import assert from 'node:assert/strict';
import { execFile, execFileSync } from 'node:child_process';
import { promisify } from 'node:util';
import { readFileSync } from 'node:fs';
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

execFileSync('docker', ['exec', '-i', 'supabase_db_store-upfront', 'psql',
  '-X', '-v', 'ON_ERROR_STOP=1', '-U', 'postgres', '-d', 'postgres'],
  { input: readFileSync(new URL('./shop-foundation.sql', import.meta.url)), stdio: ['pipe', 'inherit', 'inherit'] });
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  // Fail closed if the frontend was built for a hosted project.
  await page.route('**/*', route => ['127.0.0.1', 'localhost'].includes(new URL(route.request().url()).hostname)
    ? route.continue() : route.abort());
  await page.goto(origin + '/signup');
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
    values ('${shopId}','fixture-${shopId}','Receipt test shop','cafe','9999999999','${id}');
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
  await page.getByRole('button',{name:'Prepare PDF receipt'}).click();
  const downloading = page.waitForEvent('download');
  await page.getByRole('button',{name:'Download PDF'}).click();
  const downloaded = await downloading;
  assert.equal(downloaded.suggestedFilename(), 'Receipt-T-'+orderId+'.pdf');
  assert.equal(readFileSync(await downloaded.path()).subarray(0,5).toString(), '%PDF-');
  console.log('Eight concurrent 80-item imports persisted 80 rows. An owner downloaded the saved order as a PDF.');
  await logout();
  await page.goto(origin + '/manage');
  await page.getByRole('heading', { name: 'Sign in to your store' }).waitFor();
  console.log('Mobile login persisted across refresh. Logout protected the dashboard.');
} finally {
  await browser.close();
}
