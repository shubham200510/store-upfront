const corsHeaders = {
  'Vary': 'Origin',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info, x-region, x-relay',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Cache-Control': 'no-store',
};

const invalidCredentials = { message: 'We could not sign in with that number and password.' };
const unavailable = { message: 'Phone sign-in is temporarily unavailable. Try email sign-in.' };

function defaultKey(keySet: string, legacy: string): string | undefined {
  const configured = Deno.env.get(keySet);
  if (configured) {
    const parsed: unknown = JSON.parse(configured);
    if (parsed && typeof parsed === 'object' && 'default' in parsed && typeof parsed.default === 'string') return parsed.default;
  }
  return Deno.env.get(legacy);
}

function apiHeaders(apiKey: string): HeadersInit {
  return {
    apikey: apiKey,
    ...(!apiKey.startsWith('sb_') ? { Authorization: `Bearer ${apiKey}` } : {}),
    'Content-Type': 'application/json',
  };
}

async function readCredentials(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let length = 0;
  let body = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > 4096) {
        void reader.cancel().catch(() => undefined);
        return null;
      }
      body += decoder.decode(value, { stream: true });
    }
    const input: unknown = JSON.parse(body + decoder.decode());
    if (!input || typeof input !== 'object' || !('phone' in input) || !('password' in input)) return null;
    const { phone, password } = input;
    if (typeof phone !== 'string' || !/^\+91\d{10}$/.test(phone)
      || typeof password !== 'string' || !password || password.length > 1024) return null;
    return { phone, password };
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

Deno.serve(async (request) => {
  const headers = new Headers(corsHeaders);
  const origin = request.headers.get('Origin');
  const allowed = (Deno.env.get('STOREFRONT_ALLOWED_ORIGINS') ?? 'https://www.storeupfront.com,https://storeupfront.com')
    .split(',').map(value => value.trim());
  if (origin !== null) {
    if (origin === 'null' || !allowed.includes(origin)) return new Response(null, { status: 403, headers });
    headers.set('Access-Control-Allow-Origin', origin);
  }
  function reply(payload: object, status: number) {
    return Response.json(payload, { status, headers });
  }
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (request.method !== 'POST') return reply({ message: 'Method not allowed.' }, 405);

  try {
    const url = Deno.env.get('SUPABASE_URL');
    const anonKey = defaultKey('SUPABASE_PUBLISHABLE_KEYS', 'SUPABASE_ANON_KEY');
    const serviceKey = defaultKey('SUPABASE_SECRET_KEYS', 'SUPABASE_SERVICE_ROLE_KEY');
    if (!url || !anonKey || !serviceKey) return reply(unavailable, 503);

    const callerKey = request.headers.get('apikey');
    if (!callerKey || (callerKey !== anonKey && callerKey !== Deno.env.get('SUPABASE_ANON_KEY'))) {
      return reply(invalidCredentials, 401);
    }
    const credentials = await readCredentials(request);
    if (!credentials) return reply(invalidCredentials, 401);

    const { phone, password } = credentials;
    const rpc = (name: string) => fetch(`${url}/rest/v1/rpc/${name}`, {
      method: 'POST', headers: apiHeaders(serviceKey), body: JSON.stringify({ p_phone: phone }),
      signal: AbortSignal.timeout(8000),
    });

    const rate = await rpc('reserve_phone_login_attempt');
    if (!rate.ok) return reply(unavailable, 503);
    if (await rate.json() !== true) return reply(invalidCredentials, 429);

    const lookup = await rpc('get_login_email_by_phone');
    if (!lookup.ok) return reply(unavailable, 503);
    const email: unknown = await lookup.json();
    const signIn = await fetch(`${url}/auth/v1/token?grant_type=password`, {
      method: 'POST', headers: apiHeaders(anonKey),
      body: JSON.stringify({ email: typeof email === 'string' ? email : 'phone-login-placeholder@local-growth.invalid', password }),
      signal: AbortSignal.timeout(8000),
    });

    if (signIn.status === 429) return reply(invalidCredentials, 429);
    if (signIn.status >= 500) return reply(unavailable, 503);
    if (!signIn.ok || typeof email !== 'string') return reply(invalidCredentials, 401);

    const session: unknown = await signIn.json();
    if (!session || typeof session !== 'object' || !('access_token' in session) || !('refresh_token' in session)
      || typeof session.access_token !== 'string' || typeof session.refresh_token !== 'string') return reply(unavailable, 503);

    return reply({ access_token: session.access_token, refresh_token: session.refresh_token }, 200);
  } catch {
    return reply(unavailable, 503);
  }
});
