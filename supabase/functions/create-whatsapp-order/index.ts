import { createOrderHandler } from './handler.ts';

function getServiceKey(): string | undefined {
  const keys = Deno.env.get('SUPABASE_SECRET_KEYS');
  if (keys) {
    const parsed: unknown = JSON.parse(keys);
    if (parsed && typeof parsed === 'object' && 'default' in parsed && typeof parsed.default === 'string') {
      return parsed.default;
    }
  }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
}

const origins = new Set(
  (Deno.env.get('CHECKOUT_ALLOWED_ORIGINS') ?? 'https://www.storeupfront.com')
    .split(',').map((origin) => origin.trim()).filter(Boolean),
);

Deno.serve(createOrderHandler({
  origins,
  turnstileSecret: Deno.env.get('TURNSTILE_SECRET_KEY'),
  supabaseUrl: Deno.env.get('SUPABASE_URL'),
  serviceKey: getServiceKey(),
}));
