import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { upiCheckout } from '../../supabase/functions/upi-checkout/handler.ts';
import { tableFromUrl, tableQuery } from '../../src/features/qr/qr.ts';

const id = 'a0000000-0000-4000-8000-000000000001',
  key = crypto.randomUUID();
const config = {
  origin: 'https://merchant.example',
  url: 'https://local.example',
  service: 'test',
  mode: 'sandbox',
};
const context = {
  shop: 'shop',
  account: 'account',
  app: 'app',
  mode: 'sandbox',
  secret: 'test-secret',
  amount: 4075,
  phone: '9999999999',
  slug: 'test-cafe',
  expires: '2026-12-12T08:00:00Z',
  active: true,
  paid: false,
};
const good = {
  order_id: 'su_' + id,
  payment_status: 'SUCCESS',
  is_captured: true,
  order_amount: 40.75,
  payment_amount: 40.75,
  payment_group: 'upi',
  payment_currency: 'INR',
  order_currency: 'INR',
  cf_payment_id: '1234567',
};
function simulate(payment = good) {
  const captures: unknown[] = [],
    requests: string[] = [];
  const handler = upiCheckout(config, async (url, opts) => {
    const path = String(url);
    requests.push(path);
    if (path.endsWith('gateway_context')) return Response.json(context);
    if (path.endsWith('capture_checkout')) {
      captures.push(JSON.parse(String(opts?.body)));
      return new Response(null, { status: 204 });
    }
    if (path.endsWith('/payments')) return Response.json([payment]);
    if (path.endsWith('/pg/orders')) {
      assert.equal(new Headers(opts?.headers).get('x-idempotency-key'), id);
      const order = JSON.parse(String(opts?.body));
      assert.equal(order.order_amount, 40.75);
      assert.equal(order.order_meta.payment_methods, 'upi');
      assert.equal(order.customer_details.customer_phone, context.phone);
      assert.equal(order.order_meta.return_url, config.origin + '/test-cafe');
      return Response.json({ ...order, order_status: 'ACTIVE', payment_session_id: 'session' });
    }
    throw Error('Unexpected request');
  });
  return { handler, requests, captures };
}
const checkout = (action: string) =>
  new Request(config.url, {
    method: 'POST',
    headers: { Origin: config.origin },
    body: JSON.stringify({ action, order: id, key, amount: 1, paid: true }),
  });
const webhook = (valid = true) => {
  const body = JSON.stringify({
    type: 'PAYMENT_SUCCESS_WEBHOOK',
    data: { order: { order_id: 'su_' + id }, payment: { cf_payment_id: '1234567' } },
  });
  const ts = Date.now().toString();
  const sig = createHmac('sha256', context.secret)
    .update(ts + body)
    .digest('base64');
  return new Request(config.url + '?webhook=1', {
    method: 'POST',
    headers: { 'x-webhook-signature': sig, 'x-webhook-timestamp': ts },
    body: valid ? body : body + ' ',
  });
};
test('Table QR retains the issued code and rejects malformed table links', () => {
  assert.deepEqual(tableFromUrl(tableQuery({ seat: 3, token: id })), { seat: 3, token: id });
  assert.equal(tableFromUrl('?table=4&seat=x'), null);
  assert.equal(tableFromUrl('?table=0&seat=' + id), null);
});
test('Gateway initiation uses server totals and never returns merchant secrets', async () => {
  const { handler, captures } = simulate();
  const res = await handler(checkout('start'));
  assert.deepEqual(await res.json(), { session: 'session', mode: 'sandbox' });
  assert.equal(captures.length, 0);
});
test('Signed webhook must match the raw bytes before provider verification', async () => {
  const { handler, requests, captures } = simulate();
  assert.equal((await handler(webhook(false))).status, 401);
  assert.equal(requests.length, 1);
  assert.equal(captures.length, 0);
  assert.equal((await handler(webhook())).status, 200);
  assert.deepEqual(captures, [
    { p_order: id, p_account: 'account', p_shop: 'shop', p_paise: 4075, p_payment: '1234567' },
  ]);
});
test('Wrong order, amount, currency, unpaid, non-UPI and uncaptured results stay pending', async () => {
  for (const override of [
    { order_id: 'su_other' },
    { payment_amount: 0.1 },
    { order_amount: 40 },
    { payment_currency: 'USD' },
    { payment_status: 'FAILED' },
    { payment_status: 'PENDING' },
    { payment_group: 'card' },
    { is_captured: false },
  ]) {
    const { handler, captures } = simulate({ ...good, ...override });
    assert.deepEqual(await (await handler(checkout('check'))).json(), { paid: false });
    assert.equal(captures.length, 0);
  }
});
test('When a webhook is delayed, server verification can still confirm a captured payment', async () => {
  const { handler, captures } = simulate();
  assert.deepEqual(await (await handler(checkout('check'))).json(), { paid: true });
  assert.equal(captures.length, 1);
});
test('Missing environment cannot open an online payment', async () => {
  assert.equal((await upiCheckout({ ...config, mode: '' })(checkout('start'))).status, 503);
});
