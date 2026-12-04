import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { startStack } from './local-stack.mjs';
import { openBrowsers, authFixture } from './browser-fixture.mjs';

test('storefront on an isolated database', { timeout:180000 }, async t => {
  const db = await startStack(t);
  const { origin, newPage, violations } = await openBrowsers(t,db);
  const admin = await newPage(), a = await newPage(), b = await newPage();
  const auth = await authFixture(admin,db);
  const label = 'Tea <small> & ginger';
  const productPath = origin + '/test-cafe';
  const dataRequest = (path, token, options = {}) => fetch(db.api + '/' + path, {
    ...options, headers:{Authorization:'Bearer ' + token, 'Content-Type':'application/json', ...options.headers},
  });
  await admin.goto(origin + '/login');
  await admin.getByRole('button',{name:/with Email instead/i}).click();
  await admin.getByLabel('Email address').fill('owner@example.invalid');
  await admin.getByLabel('Password',{exact:true}).fill('fixture-password');
  await admin.getByRole('button',{name:'Sign In',exact:true}).click();
  await admin.waitForURL('**/manage');
  await a.goto(productPath);
  async function edit(oldName, name, price) {
    await admin.getByRole('button',{name:'Edit ' + oldName,exact:true}).click();
    await admin.getByLabel('Item name').fill(name);
    await admin.getByLabel('Price (₹)').fill(String(price));
    const committed = admin.waitForResponse(r => r.request().method()==='PATCH' && r.url().includes('/items?') && r.ok());
    await admin.getByRole('button',{name:'Save Item'}).click();
    await committed;
    return performance.now();
  }

  await t.test('A/E: admin edit, escaped text, live price and reconnect', async () => {
    await a.getByText('Tea',{exact:true}).waitFor();
    const begin = await edit('Tea',label,15);
    await a.getByText(label,{exact:true}).waitFor();
    await a.getByText('₹15',{exact:true}).first().waitFor();
    const delay = Math.round(performance.now()-begin);
    assert(delay < 5500, '5 second poll plus 500 ms local rendering allowance');
    await admin.getByText(label,{exact:true}).waitFor();
    assert.equal(await a.getByText(label,{exact:true}).locator('small').count(),0);
    await a.context().setOffline(true);
    await a.getByText(/You are offline/).waitFor();
    await edit(label,label,17);
    const reconnect = performance.now();
    await a.context().setOffline(false);
    await a.getByText('₹17',{exact:true}).first().waitFor();
    console.log('Live edit ms',delay,'reconnect ms',Math.round(performance.now()-reconnect));
    db.restart();
    assert.equal((await db.query('select price from items where id=$1',[db.item])).rows[0].price,'17.00');
  });

  await t.test('B: simultaneous checkouts and idempotent replay', async () => {
    await b.goto(productPath);
    let release;
    const both = new Promise(resolve => { release=resolve; });
    let arrivals=0;
    for (const page of [a,b]) {
      await page.getByRole('button',{name:/^Add .* to order/}).first().click();
      await page.getByRole('button',{name:/View Order/}).click();
      await page.route('**/rpc/submit_store_order',async route => {
        if (++arrivals===2) release();
        await both;
        await route.continue();
      },{times:1});
    }
    const responses = [a,b].map(p=>p.waitForResponse(r=>r.url().endsWith('/rpc/submit_store_order')));
    await Promise.all([a,b].map(p=>p.getByRole('button',{name:'Save order'}).click()));
    const results = await Promise.all(responses);
    assert.equal(results.filter(r=>r.ok()).length,1);
    const winner = results.findIndex(r=>r.ok());
    await [a,b][winner].getByText(/Order saved/).waitFor();
    await [a,b][1-winner].getByText(/no longer available in that quantity/).waitFor();
    const success = results[winner], id = await success.json();
    const repeat = await dataRequest('rpc/submit_store_order', db.token({role:'anon'}), {method:'POST',body:success.request().postData()});
    assert.equal(await repeat.json(),id);
    const result=await db.query('select stock_quantity, (select count(*)::int from orders) as orders from items where id=$1',[db.item]);
    assert.deepEqual(result.rows,[{stock_quantity:0,orders:1}]);
  });

  const buyerA=randomUUID(), buyerB=randomUUID();
  await db.query('insert into auth.users(id) values ($1),($2)',[buyerA,buyerB]);
  const buyer=await db.session(buyerA), stranger=await db.session(buyerB);
  // Purchase under A's actual authenticated role to exercise the current ownership model.
  await db.query('update items set stock_quantity=1 where id=$1',[db.item]);
  const purchase=await dataRequest('rpc/submit_store_order',buyer.access,{method:'POST',body:JSON.stringify({
    p_business_id:db.business,p_request_id:randomUUID(),p_lines:[{item_id:db.item,quantity:1,expected_price:17}],
  })});
  assert(purchase.ok);
  const orderPath='orders?select=id&id=eq.' + await purchase.json();
  await t.test('C: customer B cannot read the order or edit stock',async()=>{
    assert.deepEqual(await (await dataRequest(orderPath,stranger.access)).json(),[]);
    const edit=await dataRequest('items?id=eq.'+db.item,stranger.access,{method:'PATCH',headers:{Prefer:'return=representation'},body:'{"price":55}'});
    assert.deepEqual(await edit.json(),[]);
    assert.deepEqual(await (await dataRequest('rpc/get_recent_store_orders',stranger.access,{method:'POST',body:JSON.stringify({p_business_id:db.business})})).json(),[]);
    assert.equal((await db.query('select price from items where id=$1',[db.item])).rows[0].price,'17.00');
  });
  await t.test('C: customer A can read their purchase',{todo:'Guest-order schema does not link orders to a buyer'},async()=>{
    const response=await dataRequest(orderPath,buyer.access);
    assert.equal((await response.json()).length,1);
  });
  await t.test('D: expiry, logout, token rejection and recovery callback',async()=>{
    const session=auth.session;
    const read=token=>admin.evaluate(async access=>{
      const response = await fetch('/rest/v1/orders?select=id', {headers:{Authorization:'Bearer '+access}});
      if (!response.ok) throw Error('Private order read failed: '+response.status);
      return response.json();
    },token);
    assert((await read(session.access)).length>=1);
    await db.query("update auth.sessions set not_after=now()-interval '1 minute' where id=$1",[session.id]);
    assert.deepEqual(await read(session.access),[]);
    await db.query('update auth.sessions set not_after=null where id=$1',[session.id]);
    for(const invalid of [db.token({role:'authenticated',exp:1}),db.token({role:'authenticated'},'untrusted-test-key')]){
      assert.equal((await dataRequest('orders?select=id',invalid)).status,401);
    }
    assert.equal((await admin.context().cookies()).length,0);
    const revoked = admin.waitForResponse(r => new URL(r.url()).pathname === '/auth/v1/logout' && r.ok());
    await admin.getByRole('button',{name:/sign out|logout/i}).first().click();
    await revoked;
    await admin.waitForURL('**/login*');
    assert.deepEqual(await read(session.access),[]);
    await admin.getByRole('button',{name:/with Email instead/i}).click();
    await admin.getByLabel('Email address').fill('owner@example.invalid');
    await admin.getByRole('button',{name:'Forgot password?'}).click();
    await admin.getByText(/If this email is registered/).waitFor();
    await admin.goto(origin+'/reset-password?code=fixture-code');
    await admin.getByRole('heading',{name:'Set a new password'}).waitFor();
    assert.equal(new URL(admin.url()).search,'');
  });

  await t.test('F: QR analytics obey opt-in and withdrawal',async()=>{
    const events=async()=>(await db.query('select count(*)::int as n from analytics_events')).rows[0].n;
    const initial=await events();
    async function scan(){await b.goto(origin+'/r/test-cafe/menu');await b.waitForURL(productPath);}
    for(const [choice,additional] of [[null,0],['Reject analytics',0],['Accept analytics',1],['Reject analytics',1]]){
      if(choice){
        await b.goto(origin+'/help/privacy');
        await b.getByText('Cookie preferences',{exact:true}).click();
        await b.getByRole('button',{name:choice}).click();
      }
      await scan();
      assert.equal(await events(),initial+additional);
    }
  });
  await t.test('D: rejected renewal sends an expired owner session back to login',async()=>{
    const page = await newPage();
    const identity = await authFixture(page, db);
    await page.clock.install();
    await page.goto(origin+'/login');
    await page.getByRole('button',{name:/with Email instead/i}).click();
    await page.getByLabel('Email address').fill('owner@example.invalid');
    await page.getByLabel('Password',{exact:true}).fill('fixture-password');
    await page.getByRole('button',{name:'Sign In',exact:true}).click();
    await page.getByRole('heading',{name:'Manage your business'}).waitFor();
    identity.rejectRefresh = true;
    const rejected = page.waitForResponse(r=>r.url().includes('grant_type=refresh_token') && r.status()===400);
    await page.clock.fastForward('01:01:00');
    await rejected;
    await page.waitForURL('**/login*');
  });
  assert.deepEqual(violations,[]);
});
