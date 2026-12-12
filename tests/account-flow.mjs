import {careFlow,offlineFlow} from './browser/care-flow.mjs';
import {legalFlow,analyticsFlow} from './browser/legal-flow.mjs';
import assert from 'node:assert/strict';
import { execFile, execFileSync } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdirSync, readFileSync } from 'node:fs';
import { randomInt, randomUUID } from 'node:crypto';
import { chromium } from 'playwright-core';

// This check only uses the disposable Supabase CLI database and local preview.
const origin = 'http://127.0.0.1:4173';
const email = `account-${randomUUID()}@example.com`;
const password = `Aa1!${randomUUID()}`;
const phone = String(randomInt(7000000000, 7999999999));
function sql(query) {
  return execFileSync('docker', ['exec', 'supabase_db_store-upfront', 'psql',
    '-XAt', '-v', 'ON_ERROR_STOP=1', '-U', 'postgres', '-d', 'postgres', '-c', query],
  { encoding: 'utf8' }).trim();
}

for (const file of ['shop-foundation.sql','checkout-console.sql','shop-architecture.sql','scan-pay.sql','live-queue.sql','shop-care.sql']) execFileSync('docker', ['exec', '-i', 'supabase_db_store-upfront', 'psql',
  '-X', '-v', 'ON_ERROR_STOP=1', '-U', 'postgres', '-d', 'postgres'],
  { input: readFileSync(new URL('./database/'+file, import.meta.url)), stdio: ['pipe', 'inherit', 'inherit'] });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({viewport:{width:1440,height:960}});
  mkdirSync('dashboard-previews',{recursive:true});
  async function capture(name) {
    await page.screenshot({path:'dashboard-previews/'+name+'.png', animations:'disabled'});
  }
  // Fail closed if the frontend was built for a hosted project.
  await page.route('**/*', route => ['127.0.0.1', 'localhost'].includes(new URL(route.request().url()).hostname)
    ? route.continue() : route.abort());
  await legalFlow(page,origin,capture);
  await page.goto(origin + '/signup');
  await page.getByRole('link',{name:'Privacy Policy',exact:true}).waitFor();
  await page.getByLabel('Your Name').fill('Account flow check');
  await page.getByRole('textbox', { name: 'Indian phone number (+91)', exact: true }).fill(phone);
  await page.getByLabel('Email address').fill(email);
  await page.getByLabel('Create Password').fill(password);
  await page.getByRole('button', { name: 'Create account' }).click();
  async function dashboard() {
    await page.waitForURL(origin + '/manage');
    await page.getByRole('heading', { name: 'Manage your business' }).waitFor();
    await page.getByText(email, { exact: true }).waitFor();
  }
  await dashboard();
  const id = sql(`select u.id from auth.users u join public.client_profiles p on p.id=u.id
    where u.email='${email}' and p.email=u.email and p.phone='+91${phone}' and p.full_name='Account flow check'`);
  assert.match(id, /^[0-9a-f-]{36}$/);
  console.log('Signup persisted a matching Auth user and profile and opened the dashboard.');
  await page.reload();
  await dashboard();
  async function logout() {
    await page.getByRole('button', { name: 'Sign Out', exact: true }).click();
    await page.waitForURL(url => url.pathname === '/login');
  }
  await logout();
  await page.getByLabel('Email address').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password + 'wrong');
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();
  await page.getByRole('alert').filter({ hasText: 'The email and password do not match.' }).waitFor();
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();
  await dashboard();
  await page.reload();
  await dashboard();
  console.log('Wrong password showed an error. Email login persisted across a full refresh.');

  const policy = 'test_profile_' + id.replaceAll('-', '');
  sql(`create policy ${policy} on public.client_profiles as restrictive for select to authenticated using (id <> '${id}')`);
  try {
    await page.reload();
    await page.getByRole('alert').filter({ hasText: 'Your account profile is missing or you do not have access to it.' }).waitFor();
  } finally {
    sql(`drop policy ${policy} on public.client_profiles`);
  }
  await page.getByRole('button', { name: 'Retry account setup' }).click();
  await dashboard();
  console.log('A real RLS-hidden profile showed an error and retry recovered.');

  await logout();
  await page.getByRole('button', { name: 'Sign in with Mobile instead' }).click();
  await page.getByRole('textbox', { name: 'Indian phone number (+91)', exact: true }).fill(phone);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();
  await dashboard();
  await page.reload();
  await dashboard();
  // Exercise parallel saves and the actual owner receipt workflow on the disposable DB.
  const shopId = randomUUID();
  const orderId = randomUUID();
  sql(`insert into public.businesses(id,slug,name,category,whatsapp_number,owner_user_id)
    values ('${shopId}','fixture-${shopId}','Roast House Cafe','cafe','9999999999','${id}');
    insert into public.orders(id,business_id,order_number,request_id,customer_name,customer_phone,subtotal,grand_total)
    values ('${orderId}','${shopId}','T-${orderId}','test-request','Buyer','9999999999',45,45);
    insert into public.order_lines(order_id,item_name,quantity,unit_price,line_total)
    values ('${orderId}','Chai',1,45,45)`);
  const menu = JSON.stringify(Array.from({length:80}, (_, n) => ({section:'Menu', name:'Item '+n, price:n+1})));
  const save = `begin; set local role authenticated; set local request.jwt.claims='{"sub":"${id}","role":"authenticated"}';
    select public.import_reviewed_menu('${shopId}','${menu}')->>'skipped'; commit;`;
  await Promise.all(Array.from({length:8}, () => promisify(execFile)('docker',['exec','supabase_db_store-upfront',
    'psql','-XAt','-v','ON_ERROR_STOP=1','-U','postgres','-d','postgres','-c',save])));
  assert.equal(sql(`select count(*) from public.items where business_id='${shopId}'`),'80');
  assert.equal(sql(`select count(*) from public.sections where business_id='${shopId}'`),'1');
  await page.reload();
  await page.getByText('Bill & order details',{exact:true}).click();
  const billEvent = page.waitForEvent('download');
  await page.getByRole('button',{name:'Download bill PDF'}).click();
  const bill = await billEvent;
  assert.equal(bill.suggestedFilename(),'Bill-T-'+orderId+'.pdf');
  assert.equal(readFileSync(await bill.path()).subarray(0,5).toString(), '%PDF-');
  await page.getByText('Order receipt',{exact:true}).click();
  await page.getByRole('button',{name:'Prepare PDF receipt'}).click();
  const downloading = page.waitForEvent('download');
  await page.getByRole('button',{name:'Download PDF'}).click();
  const downloaded = await downloading;
  assert.equal(downloaded.suggestedFilename(), 'Receipt-T-'+orderId+'.pdf');
  assert.equal(readFileSync(await downloaded.path()).subarray(0,5).toString(), '%PDF-');
  await page.getByRole('button',{name:'Orders open · pause'}).click();
  await page.getByRole('button',{name:'Orders paused · resume'}).click();
  await page.getByRole('button',{name:'Orders open · pause'}).waitFor();
  await page.getByRole('button',{name:'Photo menu',exact:true}).click();
  await page.getByLabel('Paste your items or services').fill('Hot drinks:\nMasala chai ₹25\nFilter coffee ₹40');
  await page.getByRole('button',{name:'Preview items'}).click();
  await page.getByRole('button',{name:'Add 2 reviewed items'}).click();
  await page.getByText(/Added 2 items/).waitFor();
  const catalogEvent = page.waitForEvent('download');
  await page.getByRole('button',{name:'Download price list PDF'}).click();
  const catalog = await catalogEvent;
  assert.equal(catalog.suggestedFilename(),'Price-list-fixture-'+shopId+'.pdf');
  assert.equal(readFileSync(await catalog.path()).subarray(0,5).toString(),'%PDF-');
  assert.equal(sql(`select count(*) from public.items where business_id='${shopId}' and name='Masala chai' and price=25`),'1');
  await page.getByRole('button',{name:'Status posters',exact:true}).click();
  const product=page.getByRole('combobox',{name:'Feature an item or service'});
  const teaId=sql(`select id from public.items where business_id='${shopId}' and name='Masala chai'`);
  const { posterMessages }=await import('../supabase/functions/catalog-draft/poster.ts');
  const dbUrl='http://127.0.0.1:54321';
  const anonKey=process.env.VITE_SUPABASE_ANON_KEY;
  const messages=await posterMessages(shopId,{item:teaId,language:'English'},
    {url:dbUrl,anonKey},'Bearer '+anonKey,fetch);
  assert.deepEqual(JSON.parse(messages[1].content),{item:'Masala chai'});
  await product.selectOption(teaId);
  await page.getByRole('button',{name:'ગુજરાતી'}).click();
  await page.getByPlaceholder('અમારી પૂરી યાદી જુઓ').waitFor();
  await page.getByRole('button',{name:'English',exact:true}).click();
  await page.locator('p').filter({hasText:'Masala chai · ₹25'}).waitFor();
  await page.getByLabel('Caption',{exact:true}).fill('Time for a chai break?');
  await capture('shop-poster');
  const posterReady=page.waitForEvent('download');
  await page.getByRole('button',{name:'Download status poster'}).click();
  const poster=await posterReady;
  assert.equal(poster.suggestedFilename(),'fixture-'+shopId+'-status.png');
  const png=readFileSync(await poster.path());
  assert.equal(png.readUInt32BE(16),1080);
  assert.equal(png.readUInt32BE(20),1350);
  console.log('QR poster used a saved product and exported a PNG without a model key.');
  await page.getByRole('button',{name:'Customers CRM'}).click();
  await page.getByRole('heading',{name:'Customers',exact:true}).waitFor();
  await careFlow(page,sql,shopId,capture);
  await page.getByRole('button',{name:'Settings',exact:true}).click();
  await page.getByText('Direct UPI without automatic verification',{exact:true}).click();
  await page.getByLabel('Merchant UPI ID').waitFor();
  const auto=page.getByRole('switch',{name:'Auto-accept pay-later orders'});
  await auto.click();
  await page.getByRole('switch',{name:'Auto-accept pay-later orders',checked:true}).waitFor();
  await page.getByRole('button',{name:'QR & Share',exact:true}).click();
  await page.getByRole('button',{name:'QR Standee',exact:true}).click();
  const qrSheet=page.getByRole('dialog',{name:'QR Standee'});
  await qrSheet.getByLabel(/Table number/).fill('4');
  await qrSheet.getByRole('button',{name:'Create table QR'}).click();
  const tableHref=await qrSheet.getByRole('link').getAttribute('href');
  assert.equal(new URL(tableHref).searchParams.get('table'),'4');
  await offlineFlow(browser,origin,shopId,sql);
  await analyticsFlow(browser,origin,'fixture-'+shopId);
  await page.goto(tableHref);
  await page.getByRole('button',{name:'Add Item 0 to order',exact:true}).click();
  await page.getByRole('button',{name:/View Order/i}).click();
  await page.getByText(/Pay later without filling a form/).waitFor();
  const policyLinks=page.locator('.su-order-agreement a');
  assert.deepEqual(await policyLinks.evaluateAll(as=>as.map(a=>a.pathname+a.search)),
    ['terms-and-conditions','privacy-policy','refund-policy'].map(x=>'/'+x+'?shop=fixture-'+shopId));
  await capture('legal-checkout');
  await page.getByRole('button',{name:'Place order · pay later'}).click();
  await page.getByText(/Order confirmed · SU-/).waitFor();
  assert.equal(sql(`select count(*) from public.orders where business_id='${shopId}' and status='confirmed' and table_number=4 and customer_id is null`),'1');
  console.log('Table QR produced a confirmed pay-later order without a name or phone.');
  sql(`update public.businesses set upi_vpa='fixture@test',upi_mcc='5812' where id='${shopId}'`);
  await page.goto(origin + '/fixture-' + shopId);
  await page.getByRole('button',{name:'Add Item 0 to order',exact:true}).click();
  await page.getByRole('button',{name:/View Order/i}).click();
  await page.getByLabel('Customer name').fill('Checkout buyer');
  await page.getByLabel('Your WhatsApp number').fill(phone);
  await page.getByRole('button',{name:'Place order · pay later'}).waitFor();
  await page.getByRole('button',{name:'Place order & pay by UPI'}).click();
  const paymentLink = page.getByRole('link',{name:'Open UPI app'});
  await paymentLink.waitFor();
  const intent = new URL(await paymentLink.getAttribute('href'));
  assert.equal(intent.searchParams.get('pa'),'fixture@test');
  assert.equal(intent.searchParams.get('am'),'1.00');
  assert.equal(sql(`select count(*) from public.orders where business_id='${shopId}' and payment_method='upi' and received_at is null`),'1');
  console.log('Guest checkout saved an unpaid UPI order with the correct recipient and server total.');
  sql(`update public.businesses set city='Vadodara' where id='${shopId}';
    update public.orders set order_number='SU-104' where id='${orderId}';
    update public.items set name=case name
      when 'Item 0' then 'Masala sandwich' when 'Item 1' then 'Cold coffee'
      when 'Item 2' then 'Paneer roll' when 'Item 3' then 'Lemon soda' else name end
      where business_id='${shopId}' and name in ('Item 0','Item 1','Item 2','Item 3');
    insert into public.businesses(slug,name,city,category,whatsapp_number) values
      ('console-velvet','Velvet Studio Salon','Ahmedabad','salon','9999999999'),
      ('console-kesar','Shree Kesar Mithai','Surat','sweet_shop','9999999999');
    insert into public.shop_operations(business_id,plan,renewal,setup,dispatch)
      select id,'Starter',current_date+12,'Ready','Delivered' from public.businesses where slug='console-kesar';`);
  await page.goto(origin + '/manage');
  await page.getByRole('button',{name:'Accept order'}).first().waitFor();
  await capture('owner-overview');
  await page.getByRole('button',{name:'Check UPI',exact:true}).click();
  await page.getByText('UPI · awaiting bank confirmation',{exact:true}).waitFor();
  assert.equal(await page.locator('article.su-order').count(),1);
  await page.locator('article.su-order').filter({hasText:'UPI · awaiting bank confirmation'}).getByRole('button',{name:'Accept order'}).click();
  await page.getByRole('button',{name:'Start preparing'}).waitFor();
  await page.setViewportSize({width:390,height:844});
  await page.getByRole('button',{name:'Menu',exact:true}).click();
  await page.getByRole('button',{name:'Live orders',exact:true}).click();
  await page.getByRole('heading',{name:'Live orders queue'}).waitFor();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  for(const text of ['Table 4','Checkout buyer']){
    await page.locator('article.su-order').filter({hasText:text}).getByRole('button',{name:'Start preparing'}).waitFor();
  }
  await capture('owner-mobile');
  await page.setViewportSize({width:1440,height:960});
  console.log('Eight concurrent 80-item imports persisted 80 rows. An owner downloaded the saved order as a PDF.');
  // Exercise a separate shop and a second, signed-out device. Do not contact Meta.
  const queueId=randomUUID();
  sql(`insert into public.businesses(id,slug,name,category,whatsapp_number,owner_user_id)
      values ('${queueId}','queue-${queueId}','Zen Clinic','clinic','9999999999','${id}');
      insert into public.queue_senders(business_id,phone_id,wa_number,template_name,vault_secret_id,enabled)
      values ('${queueId}','123456','919999999999','fixture',gen_random_uuid(),true)`);
  await page.goto(origin+'/manage');
  await page.getByRole('combobox',{name:'Storefront'}).selectOption(queueId);
  await page.getByRole('button',{name:'Live tokens',exact:true}).click();
  await page.getByRole('button',{name:'Open live queue'}).click();
  await page.getByRole('button',{name:'Add walk-in'}).click();
  await page.getByRole('button',{name:'Call next · #01'}).click();
  await page.getByRole('button',{name:'Finish #01'}).waitFor();
  const remaining=Number(sql("select 1440-floor(extract(epoch from (now() at time zone 'Asia/Kolkata')::time)/60)"));
  if(remaining>46){
    await page.getByRole('button',{name:'Add walk-in'}).click();
    await page.getByRole('button',{name:'Call next · #02'}).waitFor();
  }else sql(`update public.queue_boards set next_at=now() where business_id='${queueId}'`);
  const visitor=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  await visitor.route('**/*',route=>['127.0.0.1','localhost'].includes(new URL(route.request().url()).hostname)
    ?route.continue():route.abort());
  await visitor.goto(origin+'/queue-'+queueId);
  await visitor.getByRole('button',{name:'Reject Non-Essential'}).click();
  await visitor.getByRole('button',{name:'Get live token'}).click();
  const queueCard=visitor.getByRole('region',{name:'Live queue'});
  const alertLink=queueCard.getByRole('link',{name:'Enable WhatsApp alert'});
  await alertLink.waitFor();
  const link=new URL(await alertLink.getAttribute('href'));
  assert.equal(link.hostname,'wa.me');
  const code=link.searchParams.get('text');
  assert.match(code,/^REMIND [a-f0-9-]{36}$/);
  await visitor.reload();
  await alertLink.waitFor();
  await queueCard.evaluate(el=>el.scrollIntoView({block:'center'}));
  await visitor.screenshot({path:'dashboard-previews/queue-guest.png',animations:'disabled'});
  assert.ok(await visitor.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  sql(`select public.queue_inbound('123456','919999999999','${code.slice(7)}',false,now())`);
  await visitor.getByRole('button',{name:'Refresh queue'}).click();
  await visitor.getByText(/WhatsApp scheduled/).waitFor();
  await page.bringToFront();
  await page.getByRole('button',{name:'Refresh queue'}).click();
  await page.getByText('WhatsApp scheduled').waitFor();
  await capture('queue-owner');
  await page.getByRole('button',{name:'Call next · #02'}).click();
  await visitor.bringToFront();
  await queueCard.getByText('#02',{exact:true}).last().waitFor();
  await visitor.close();
  await page.bringToFront();
  console.log('Clinic owner called next. Guest token survived reload and updated automatically. No external messages sent.');
  await logout();
  await page.goto(origin + '/manage');
  await page.getByRole('heading', { name: 'Sign in to your store' }).waitFor();
  console.log('Mobile login persisted across refresh. Logout protected the dashboard.');
  // Grant the disposable test account the agency role and obtain a fresh signed session.
  sql(`update auth.users set raw_app_meta_data=coalesce(raw_app_meta_data,'{}') || '{"role":"super_admin"}'::jsonb where id='${id}'`);
  await page.getByLabel('Email address').fill(email);
  await page.getByLabel('Password',{exact:true}).fill(password);
  await page.getByRole('button',{name:'Sign In',exact:true}).click();
  await page.getByRole('link',{name:'Agency',exact:true}).click();
  await page.getByText('Live client shops',{exact:true}).waitFor();
  await page.getByRole('row').filter({hasText:'Roast House Cafe'}).getByRole('button',{name:'Workflow',exact:true}).click();
  const form=page.locator('form').filter({has:page.getByRole('button',{name:'Save workflow'})});
  await form.locator('select[name="plan"]').selectOption('Growth');
  await form.locator('select[name="setup"]').selectOption('In progress');
  await form.locator('select[name="dispatch"]').selectOption('Print ready');
  await form.getByRole('button',{name:'Save workflow'}).click();
  await page.getByText('Shop workflow saved.',{exact:true}).waitFor();
  assert.equal(sql(`select plan||'/'||dispatch from public.shop_operations where business_id='${shopId}'`),'Growth/Print ready');
  const shopRow=page.getByRole('row').filter({hasText:'Roast House Cafe'});
  await shopRow.getByRole('cell',{name:/Growth/}).waitFor();
  await shopRow.getByRole('cell',{name:'Print ready',exact:true}).waitFor();
  await page.reload();
  await page.getByRole('row').filter({hasText:'Roast House Cafe'}).getByRole('cell',{name:'Print ready',exact:true}).waitFor();
  await capture('super-admin-overview');
  await page.getByRole('button',{name:'Plans & billing',exact:true}).click();
  await page.getByRole('heading',{name:'Website callback requests'}).waitFor();
  await page.getByRole('button',{name:'Edit Starter',exact:true}).waitFor();
  await capture('super-admin-billing');
  await page.setViewportSize({width:390,height:844});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  console.log('The agency overview and billing console loaded for a super admin.');

  await page.setViewportSize({width:1440,height:960});
  await page.emulateMedia({reducedMotion:'reduce'});
  const demos="between '10000000-0000-4000-8000-000000000001' and '10000000-0000-4000-8000-000000000015'";
  if(sql(`select count(*) from public.businesses where id ${demos}`)==='0'){
    execFileSync('docker',['exec','-i','supabase_db_store-upfront','psql','-X','-v','ON_ERROR_STOP=1','-U','postgres','-d','postgres'],
      {input:readFileSync(new URL('../supabase/seed.sql',import.meta.url))});
  }
  // Use bundled shop photography. Keep this test independent of third-party image hosts.
  sql(`update public.businesses set cover_image_url='/landing/categories/roast-house-cafe.webp' where id='${shopId}';
      update public.businesses set cover_image_url='/landing/categories/'||slug||'.webp' where id ${demos};
      update public.gallery_offers set image_url=null where business_id ${demos} and type='offer_banner';`);
  await page.getByRole('button',{name:'Setup queue',exact:true}).click();
  await page.getByRole('heading',{name:'24-hour setup queue'}).waitFor();
  await page.locator('.su-row').filter({hasText:'Roast House Cafe'}).getByRole('button',{name:'Update workflow'}).click();
  await page.getByRole('button',{name:'Close workflow'}).click();
  await page.getByRole('button',{name:'Standee dispatch',exact:true}).click();
  await page.locator('.su-row').filter({hasText:'Roast House Cafe'}).getByText(/Print ready/).first().waitFor();
  await page.getByRole('button',{name:'Demo templates',exact:true}).click();
  await page.getByRole('button',{name:'Next',exact:true}).click();
  await page.getByText('Page 2 of 2',{exact:true}).waitFor();
  assert.equal(await page.locator('.su-directory tbody tr').count(),5);
  await page.getByRole('button',{name:'All shops',exact:true}).click();
  await shopRow.getByRole('button',{name:'Manage',exact:true}).click();
  const studio=page.getByRole('region',{name:'Theme studio'});
  await studio.getByRole('button',{name:/^Studio/}).click();
  await studio.locator('.sf-studio .sf-cover').evaluate(img=>img.decode());
  assert.equal(sql(`select layout from public.storefront_versions where business_id='${shopId}'`),'classic');
  await capture('theme-studio-admin');
  await page.setViewportSize({width:390,height:844});
  assert.ok(await studio.evaluate(s=>s.getBoundingClientRect().right<=innerWidth+1));
  await page.setViewportSize({width:1440,height:960});
  await studio.getByRole('button',{name:'Apply Studio',exact:true}).click();
  await studio.getByText('Studio saved for Roast House Cafe.',{exact:true}).waitFor();
  await studio.getByRole('button',{name:'Preview previous'}).click();
  await studio.getByRole('button',{name:'Apply Classic'}).waitFor();
  await page.goto(origin+'/fixture-'+shopId);
  await page.locator('[data-store-layout="studio"] h1').waitFor();
  console.log('Theme Studio preview, publish, previous selection and customer reload passed.');

  const slugs=sql(`select slug from public.businesses where id ${demos} order by id`).split('\n');
  assert.equal(slugs.length,15);
  await page.setViewportSize({width:420,height:900});
  for(const layout of ['classic','editorial','market','studio']){
    sql(`begin; set local role authenticated;
      set local request.jwt.claims='{"sub":"${id}","role":"authenticated","app_metadata":{"role":"super_admin"}}';
      select public.publish_shop_layout(business_id,'${layout}',layout_version)
      from public.storefront_versions where business_id ${demos};commit;`);
    for(const slug of slugs){
      console.log('Opening',layout,slug);
      await page.goto(origin+'/'+slug);
      await page.locator('[data-store-layout="'+layout+'"] h1').first().waitFor();
      if(layout!=='classic')await page.locator('.sf-cover').first().evaluate(img=>img.decode());
      await page.evaluate(()=>document.fonts.ready);
      await capture('theme-'+layout+'-'+slug);
    }
  }
  console.log('Rendered 15 demo categories in all four layouts.');
  // Simulate the external payment network only. Exercise the actual SQL and storefront on reload.
  const account=randomUUID();
  sql(`insert into public.gateway_accounts(id,business_id,mode,app_id,vault_secret_id,enabled)
    values('${account}','${shopId}','sandbox','test-gateway',gen_random_uuid(),true)`);
  let checkedOrder;
  await page.route('**/functions/v1/upi-checkout',async route=>{
    const headers={'access-control-allow-origin':origin,'access-control-allow-headers':'authorization, apikey, content-type, x-client-info','access-control-allow-methods':'POST, OPTIONS'};
    if(route.request().method()==='OPTIONS')return route.fulfill({status:204,headers});
    const payload=route.request().postDataJSON();
    if(payload.action==='start'){
      checkedOrder=payload.order;
      return route.fulfill({headers,json:{mode:'sandbox',session:'session_test'}});
    }
    return route.fulfill({headers,json:{paid:false}});
  });
  await page.route('https://sdk.cashfree.com/js/v3/cashfree.js',route=>route.fulfill({contentType:'text/javascript',
    body:"window.Cashfree=()=>({checkout:async options=>{if(options.paymentSessionId==='session_test') document.body.dataset.checkout='opened'}})"}));
  await page.goto(tableHref);
  await page.getByRole('button',{name:'Add Masala sandwich to order',exact:true}).click();
  await page.getByRole('button',{name:/View Order/i}).click();
  await page.getByLabel('Mobile number for UPI').fill('9999999999');
  await capture('table-checkout');
  await page.getByRole('button',{name:'Pay by UPI · auto-confirm'}).click();
  await page.locator('body[data-checkout="opened"]').waitFor();
  await page.getByText(/Waiting for UPI confirmation/).waitFor();
  assert.match(checkedOrder,/^[a-f0-9-]{36}$/);
  assert.equal(sql(`select count(*) from public.orders where business_id='${shopId}' and id='${checkedOrder}' and received_at is null and gateway_id='${account}'`),'1');
  await page.goto(origin+'/fixture-'+shopId);
  await page.getByText(/Waiting for UPI confirmation/).waitFor();
  await capture('upi-pending');
  sql(`begin;set local role service_role;select public.capture_checkout('${shopId}','${account}','${checkedOrder}',100,'0123456789');commit;`);
  await page.getByText(/UPI verified/).waitFor();
  await page.getByText(/Order confirmed · SU-/).waitFor();
  await capture('upi-verified');
  const receiptEvent=page.waitForEvent('download');
  await page.getByRole('button',{name:'Download receipt PDF'}).click();
  const receipt=await receiptEvent;
  assert.equal(readFileSync(await receipt.path()).subarray(0,5).toString(),'%PDF-');
  await page.getByRole('button',{name:'Done',exact:true}).click();
  await page.reload();
  assert.equal(await page.getByText(/UPI verified/).count(),0);
  console.log('Simulated checkout restored pending payment and displayed server confirmation automatically.');

} finally {
  await browser.close();
}
