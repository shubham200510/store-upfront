import assert from 'node:assert/strict';

export async function careFlow(page,sql,shop,capture){
  const cid=sql(`insert into public.customers(business_id,name,phone) values ('${shop}','Test member','+919888888888') returning id`).split('\n')[0];
  await page.getByLabel('Earn one stamp per completed order').check();
  await page.getByLabel('Counter reward').fill('Masala chai');
  await page.getByRole('button',{name:'Save loyalty settings'}).click();
  page.once('dialog',async d=>d.accept());
  await page.getByRole('button',{name:'Join loyalty'}).click();
  await page.getByText(/0 \/ 5 stamps/).waitFor();
  assert.equal(sql(`select active from public.stamp_cards where customer_id='${cid}' and business_id='${shop}'`),'t');
  await page.getByText('Try a question without sending').click();
  await page.getByLabel(/Test a menu item/).fill('How much is Masala chai?');
  await page.getByText(/Masala chai · ₹25/).waitFor();
  await capture('customers-care');
  console.log('Enrolled a loyalty member and verified a receptionist price reply.');
  await page.getByRole('button',{name:'Overview',exact:true}).click();
  const item=page.getByRole('button',{name:'Availability for Item 0',exact:true});
  await page.getByLabel('Find an item').fill('Item 0');
  await item.waitFor();
  await page.context().setOffline(true);
  await page.getByText(/Offline · Quick stock/).waitFor();
  await item.click();
  await page.getByText(/1 pending\./).waitFor();
  await page.context().setOffline(false);
  await page.getByText(/Stock changes synced/).waitFor();
  assert.equal(sql(`select in_stock from public.items where business_id='${shop}' and name='Item 0'`),'f');
  await item.click();
  await page.waitForFunction(()=>document.querySelector('[aria-label="Availability for Item 0"]')?.getAttribute('aria-pressed')==='true');
  console.log('Verified offline owner stock sync.');
}

export async function offlineFlow(browser,origin,shop,sql){
  sql(`update public.businesses set google_review_url='https://g.page/test/review' where id='${shop}'`);
  const p=await browser.newPage({viewport:{width:390,height:844}});
  p.setDefaultTimeout(18000);
  await p.route('https://**',r=>r.abort());
  await p.goto(origin+'/fixture-'+shop);
  await p.getByRole('button',{name:'Reject Non-Essential'}).click();
  await p.getByText('Help me write a review').click();
  await p.getByLabel(/What did you order/).fill('I tried the tea.');
  await p.getByLabel(/What stood out/).fill('It was cold.');
  await p.getByRole('button',{name:'Suggest wording'}).click();
  const draft=await p.getByLabel('Edit your review').inputValue();
  assert.ok(draft.includes('cold'));
  assert.equal(await p.getByRole('link',{name:'Rate us on Google'}).getAttribute('href'),'https://g.page/test/review');
  await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
  p.on('pageerror',err=>console.log('Offline exception',err.message));
  p.on('requestfailed',req=>{if(req.url().startsWith(origin+'/assets/'))console.log('Offline resource',req.url(),req.failure()?.errorText);});
  await p.context().setOffline(true);
  await p.getByRole('button',{name:'Add Item 0 to order',exact:true}).click();
  await p.getByRole('button',{name:/View Order/i}).waitFor();
  await p.reload({waitUntil:'domcontentloaded'});
  await p.getByText(/Offline · Browse/).waitFor().catch(async error=>{
    console.log(await p.evaluate(()=>[location.pathname,navigator.onLine,document.body.innerText.slice(0,300),Object.keys(sessionStorage).filter(k=>k.startsWith('su:'))]));
    throw error;
  });
  await p.getByRole('button',{name:/View Order/i}).click();
  await p.getByText(/Your bag is a draft/).waitFor();
  assert.equal(await p.getByRole('button',{name:/Place order/}).count(),0);
  await p.context().setOffline(false);
  await p.getByRole('button',{name:/Place order · pay later/}).waitFor();
  await p.close();
  console.log('Review assistant preserved criticism. Offline reload kept the cart and blocked submission.');
}
