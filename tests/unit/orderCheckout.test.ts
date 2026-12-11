import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createOrderHandler } from '../../supabase/functions/create-whatsapp-order/handler.ts';

const origin = 'https://www.storeupfront.com';
const config = {
  origins: new Set([origin]),
  turnstileSecret: 'test-secret',
  supabaseUrl: 'https://database.example',
  serviceKey: 'sb_secret_test',
};
const payload = {
  business_id: '39d1aa08-6947-4d7b-b116-2f23ef78fbf0',
  request_id: '6ca8e2b8-8e9b-46c6-9cdf-e03c2c940ce1',
  customer_name: 'Test Customer',
  customer_phone: '9999900000',
  items: [{ item_id: '791ed408-5bc5-450d-ab28-429a4235ba16', quantity: 1 }],
};
const proof = { success: true, action: 'whatsapp_order', hostname: 'www.storeupfront.com' };
const order = { order_id: 'order-id', order_number: 'SU-TEST', grand_total: 120 };

function request(body: unknown = { payload, turnstileToken: 'test-token' }, requestOrigin = origin) {
  return new Request('https://database.example/functions/v1/create-whatsapp-order', {
    method: 'POST',
    headers: { Origin: requestOrigin, 'Content-Type': 'application/json', Authorization: 'Bearer visitor' },
    body: JSON.stringify(body),
  });
}

test('verified order calls the privileged RPC with the order only', async () => {
  const calls: string[] = [];
  const fetcher: typeof fetch = async (input, init) => {
    const target = new URL(String(input));
    calls.push(target.hostname);
    if (target.hostname === 'challenges.cloudflare.com') {
      assert.deepEqual(Object.fromEntries(init?.body as URLSearchParams), {
        secret: config.turnstileSecret,
        response: 'test-token',
      });
      return Response.json(proof);
    }
    assert.equal(target.pathname, '/rest/v1/rpc/create_whatsapp_order');
    assert.equal(new Headers(init?.headers).get('apikey'), config.serviceKey);
    assert.equal(new Headers(init?.headers).get('Authorization'), null);
    assert.deepEqual(JSON.parse(String(init?.body)), { payload });
    return Response.json(order);
  };

  const response = await createOrderHandler(config, fetcher)(request());
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), origin);
  assert.deepEqual(await response.json(), order);
  assert.deepEqual(calls, ['challenges.cloudflare.com', 'database.example']);
});

test('missing proof, invalid origin, malformed order, oversized data and missing config fail before any upstream call', async () => {
  let calls = 0;
  const fetcher: typeof fetch = async () => {
    calls++;
    throw new Error('Unexpected fetch');
  };
  const handle = createOrderHandler(config, fetcher);
  assert.equal((await handle(request({ payload }))).status, 400);
  assert.equal((await handle(request(undefined, 'https://another.example'))).status, 403);
  assert.equal((await handle(request({ payload: { ...payload, items: [] }, turnstileToken: 'token' }))).status, 400);
  assert.equal((await handle(request({ payload, turnstileToken: 'x'.repeat(2049) }))).status, 400);
  assert.equal((await handle(request({ payload, padding: 'x'.repeat(128 * 1024), turnstileToken: 'token' }))).status, 413);
  const unconfigured = createOrderHandler({ ...config, turnstileSecret: undefined }, fetcher);
  assert.equal((await unconfigured(request())).status, 503);
  assert.equal(calls, 0);
});

test('rejected, duplicate, wrong-host and wrong-action proofs cannot write orders', async () => {
  for (const result of [
    { success: false, 'error-codes': ['invalid-input-response'] },
    { success: false, 'error-codes': ['timeout-or-duplicate'] },
    { ...proof, hostname: 'another.example' },
    { ...proof, action: 'other_action' },
  ]) {
    const calls: string[] = [];
    const response = await createOrderHandler(config, async (url) => {
      calls.push(new URL(String(url)).hostname);
      return Response.json(result);
    })(request());
    assert.equal(response.status, 403);
    assert.deepEqual(await response.json(), { code: 'verification_failed' });
    assert.deepEqual(calls, ['challenges.cloudflare.com']);
  }
});

test('provider outages fail closed and database errors expose only stable checkout codes', async () => {
  const offline = await createOrderHandler(config, async () => { throw new Error('Offline'); })(request());
  assert.equal(offline.status, 503);
  const phoneLimit = { code: 'P0001', message: 'too many pending orders from this phone' };
  const storeLimit = { code: 'PT429', message: 'store order limit reached' };
  for (const [failure, status, code] of [
    [phoneLimit, 429, 'phone_order_limit'],
    [storeLimit, 429, 'store_order_limit'],
    [{ message: 'An internal database error with private details' }, 502, 'order_failed'],
  ] as const) {
    const response = await createOrderHandler(config, async (url) => {
      return new URL(String(url)).hostname === 'challenges.cloudflare.com'
        ? Response.json(proof)
        : Response.json(failure, { status: 400 });
    })(request());
    assert.equal(response.status, status);
    assert.deepEqual(await response.json(), { code });
  }
});

test('the configured storefront can preflight without using a proof or an API key', async () => {
  const response = await createOrderHandler(config, async () => {
    throw new Error('Unexpected fetch');
  })(new Request('https://database.example/functions/v1/create-whatsapp-order', {
    method: 'OPTIONS',
    headers: { Origin: origin },
  }));
  assert.equal(response.status, 204);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), origin);
  assert.match(response.headers.get('Access-Control-Allow-Headers') ?? '', /apikey/);
});
