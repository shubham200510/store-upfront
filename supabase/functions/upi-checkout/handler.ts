type Config = { url: string; service: string; origin: string; mode: string };
const encoder = new TextEncoder();
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;
function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('Invalid response');
  return value as Record<string, unknown>;
}
function paise(value: unknown) {
  return typeof value === 'number' && value > 0 && Math.abs(value * 100 - Math.round(value * 100)) < 0.00001
    ? Math.round(value * 100)
    : 0;
}
async function signed(headers: Headers, body: string, secret: string) {
  const ts = headers.get('x-webhook-timestamp'),
    signature = headers.get('x-webhook-signature');
  if (!ts || !/^\d{10,16}$/.test(ts) || !signature || !/^[A-Za-z0-9+/]{43}=$/.test(signature)) return false;
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify'],
  );
  return crypto.subtle.verify(
    'HMAC',
    key,
    Uint8Array.from(atob(signature), (c) => c.charCodeAt(0)),
    encoder.encode(ts + body),
  );
}
export function upiCheckout(config: Config, request: typeof fetch = fetch) {
  const { url, service, origin, mode } = config;
  const cors = {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Cache-Control': 'no-store',
  };
  const reply = (status: number, data: unknown = {}) => Response.json(data, { status, headers: cors });
  async function rpc(name: string, params: Record<string, unknown>): Promise<unknown> {
    const res = await request(url + '/rest/v1/rpc/' + name, {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
      headers: { apikey: service, Authorization: 'Bearer ' + service, 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) throw Error('Storage unavailable');
    return name === 'gateway_context' ? res.json() : null;
  }
  return async (req: Request) => {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (req.method !== 'POST') return reply(405);
    if (
      !service ||
      !url ||
      !/^https:\/\/[a-zA-Z0-9.-]+$/.test(origin) ||
      !['production', 'sandbox'].includes(mode)
    )
      return reply(503);
    const webhook = new URL(req.url).searchParams.get('webhook') === '1';
    if (!webhook && req.headers.get('Origin') !== origin) return reply(403);
    if (Number(req.headers.get('Content-Length')) > 65536) return reply(413);
    const raw = await req.text();
    if (raw.length > 65536) return reply(413);
    let body: Record<string, unknown>, id: string;
    try {
      body = object(JSON.parse(raw));
      if (webhook) {
        const merchantId = object(object(body.data).order).order_id;
        if (typeof merchantId !== 'string' || !merchantId.startsWith('su_')) return reply(400);
        id = merchantId.slice(3);
      } else {
        if (
          typeof body.key !== 'string' ||
          !uuid.test(body.key) ||
          typeof body.order !== 'string' ||
          !['start', 'check'].includes(String(body.action))
        )
          return reply(400);
        id = body.order;
      }
      if (!uuid.test(id)) return reply(400);
    } catch {
      return reply(400);
    }
    try {
      const context = await rpc('gateway_context', {
        p_order: id,
        p_key: webhook ? null : body.key,
        p_webhook: webhook,
      });
      if (!context) return reply(403);
      const {
        shop,
        account,
        app,
        secret,
        amount,
        phone,
        slug,
        paid,
        active,
        expires,
        mode: shopMode,
      } = object(context);
      if (
        typeof app !== 'string' ||
        !app ||
        typeof secret !== 'string' ||
        !secret ||
        shopMode !== mode ||
        typeof amount !== 'number' ||
        !Number.isSafeInteger(amount) ||
        amount < 100
      )
        return reply(503);
      if (webhook) {
        if (!(await signed(req.headers, raw, secret))) return reply(401);
        if (body.type !== 'PAYMENT_SUCCESS_WEBHOOK') return reply(200);
      }
      if (paid === true) return reply(200, { paid: true });
      const merchantId = 'su_' + id;
      async function provider(path: string, payload?: unknown) {
        return request(
          (mode === 'production' ? 'https://api.cashfree.com' : 'https://sandbox.cashfree.com') +
            '/pg/orders' +
            path,
          {
            redirect: 'error',
            signal: AbortSignal.timeout(7500),
            method: payload ? 'POST' : 'GET',
            headers: {
              'x-api-version': '2025-01-01',
              'x-client-id': String(app),
              'x-client-secret': String(secret),
              'Content-Type': 'application/json',
              ...(payload ? { 'x-idempotency-key': id } : {}),
            },
            body: payload ? JSON.stringify(payload) : undefined,
          },
        );
      }
      if (!webhook && body.action === 'start') {
        if (!active || typeof slug !== 'string' || typeof expires !== 'string') return reply(409);
        let res = await provider('', {
          order_id: merchantId,
          order_amount: amount / 100,
          order_currency: 'INR',
          customer_details: { customer_id: 'guest_' + id, customer_phone: phone },
          order_expiry_time: new Date(expires).toISOString().replace(/\.\d+Z$/, '+00:00'),
          order_meta: {
            payment_methods: 'upi',
            return_url: origin + '/' + encodeURIComponent(slug),
            notify_url: url + '/functions/v1/upi-checkout?webhook=1',
          },
        });
        if (res.status === 409) res = await provider('/' + merchantId);
        if (!res.ok) return reply(502);
        const order = object(await res.json());
        if (
          order.order_id !== merchantId ||
          order.order_currency !== 'INR' ||
          paise(order.order_amount) !== amount
        )
          return reply(409);
        if (order.order_status === 'ACTIVE' && typeof order.payment_session_id === 'string') {
          return reply(200, { session: order.payment_session_id, mode });
        }
        if (order.order_status !== 'PAID') return reply(409);
      }
      // Never accept a browser callback as proof, including a claimed transaction id.
      const res = await provider('/' + merchantId + '/payments');
      if (!res.ok) return reply(502);
      const payments: unknown = await res.json();
      if (!Array.isArray(payments)) return reply(502);
      const payment = payments
        .map(object)
        .find(
          (p) =>
            p.order_id === merchantId &&
            p.payment_status === 'SUCCESS' &&
            p.is_captured === true &&
            p.payment_group === 'upi' &&
            p.payment_currency === 'INR' &&
            p.order_currency === 'INR' &&
            paise(p.order_amount) === amount &&
            paise(p.payment_amount) === amount,
        );
      if (!payment) return reply(webhook ? 503 : 200, { paid: false });
      const ref = payment.cf_payment_id;
      if (
        !(typeof ref === 'string' || (typeof ref === 'number' && Number.isSafeInteger(ref))) ||
        !/^\d{1,40}$/.test(String(ref))
      )
        return reply(502);
      if (webhook && String(object(object(body.data).payment).cf_payment_id) !== String(ref)) return reply(409);
      await rpc('capture_checkout', {
        p_order: id,
        p_account: account,
        p_shop: shop,
        p_paise: amount,
        p_payment: String(ref),
      });
      return reply(200, { paid: true });
    } catch {
      return reply(503);
    }
  };
}
