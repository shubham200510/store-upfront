import { upiCheckout } from './handler.ts';
Deno.serve(
  upiCheckout({
    url: Deno.env.get('SUPABASE_URL') ?? '',
    service: Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    origin: Deno.env.get('STOREFRONT_ORIGIN') ?? '',
    mode: Deno.env.get('UPI_ENV') ?? '',
  }),
);
