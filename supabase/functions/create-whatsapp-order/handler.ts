const siteverify = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const action = 'whatsapp_order';
const maxBodyBytes = 128 * 1024;
const uuid = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;

interface Config {
  origins: ReadonlySet<string>;
  turnstileSecret?: string;
  supabaseUrl?: string;
  serviceKey?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

async function readBody(request: Request): Promise<unknown> {
  const reader = request.body?.getReader();
  if (!reader) throw new SyntaxError('Missing body');

  const decoder = new TextDecoder('utf-8', { fatal: true });
  let body = '';
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return JSON.parse(body + decoder.decode());
      length += value.byteLength;
      if (length > maxBodyBytes) throw new RangeError('Body exceeds checkout limit');
      body += decoder.decode(value, { stream: true });
    }
  } finally {
    void reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}

function isOrderPayload(value: unknown): value is Record<string, unknown> {
  if (!isRecord(value)) return false;
  return typeof value.business_id === 'string' && uuid.test(value.business_id)
    && typeof value.request_id === 'string' && uuid.test(value.request_id)
    && typeof value.customer_name === 'string' && value.customer_name.trim().length > 0
    && typeof value.customer_phone === 'string'
    && Array.isArray(value.items) && value.items.length > 0 && value.items.length <= 50;
}

export function createOrderHandler(config: Config, fetcher: typeof fetch = fetch) {
  return async (request: Request): Promise<Response> => {
    const origin = request.headers.get('Origin');
    const headers = new Headers({ 'Cache-Control': 'no-store', Vary: 'Origin' });
    const error = (code: string, status: number) => Response.json({ code }, { status, headers });

    if (!origin || !config.origins.has(origin)) return error('origin_not_allowed', 403);
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
    headers.set('Access-Control-Allow-Headers', 'authorization, apikey, content-type, x-client-info, x-region, x-relay');

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.method !== 'POST') return error('method_not_allowed', 405);
    if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
      return error('unsupported_media_type', 415);
    }
    if (!config.turnstileSecret || !config.supabaseUrl || !config.serviceKey) {
      return error('checkout_unavailable', 503);
    }

    let body: unknown;
    try {
      body = await readBody(request);
    } catch (cause) {
      return cause instanceof RangeError ? error('payload_too_large', 413) : error('invalid_order', 400);
    }
    if (!isRecord(body) || !isOrderPayload(body.payload)) return error('invalid_order', 400);
    const token = body.turnstileToken;
    if (typeof token !== 'string' || !token.trim() || token.length > 2048) {
      return error('verification_required', 400);
    }

    try {
      const verification = await fetcher(siteverify, {
        method: 'POST',
        redirect: 'error',
        body: new URLSearchParams({ secret: config.turnstileSecret, response: token }),
        signal: AbortSignal.timeout(5000),
      });
      if (!verification.ok) return error('verification_unavailable', 503);
      const proof: unknown = await verification.json();
      if (isRecord(proof) && Array.isArray(proof['error-codes']) && proof['error-codes'].includes('internal-error')) {
        return error('verification_unavailable', 503);
      }
      if (!isRecord(proof) || proof.success !== true || proof.action !== action
        || proof.hostname !== new URL(origin).hostname) {
        return error('verification_failed', 403);
      }
    } catch {
      return error('verification_unavailable', 503);
    }

    try {
      // Only this server-side request uses the privileged key. Never forward client auth.
      const rpc = await fetcher(new URL('/rest/v1/rpc/create_whatsapp_order', config.supabaseUrl), {
        method: 'POST',
        redirect: 'error',
        headers: {
          apikey: config.serviceKey,
          ...(config.serviceKey.startsWith('sb_') ? {} : { Authorization: `Bearer ${config.serviceKey}` }),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ payload: body.payload }),
        signal: AbortSignal.timeout(10000),
      });
      const result: unknown = await rpc.json();
      if (rpc.ok && isRecord(result) && typeof result.order_id === 'string') {
        return Response.json(result, { headers });
      }
      if (isRecord(result) && result.code === 'PT429') return error('store_order_limit', 429);
      if (isRecord(result) && typeof result.message === 'string') {
        if (result.message === 'too many pending orders from this phone') return error('phone_order_limit', 429);
        if (result.message.startsWith('item not available')) return error('item_unavailable', 409);
        if (result.message === 'storefront is not active') return error('store_unavailable', 409);
      }
      return error('order_failed', 502);
    } catch {
      return error('order_failed', 502);
    }
  };
}
