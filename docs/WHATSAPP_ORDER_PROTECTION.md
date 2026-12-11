# WhatsApp order protection

The five database-backed checkouts (cafe, grocery, sweet shop, cosmetics, chemist) call the `create-whatsapp-order` Edge Function. It validates a one-use Cloudflare Turnstile proof for the storefront hostname and the `whatsapp_order` action. Checkout cannot create an order when verification is unavailable. Direct WhatsApp links which do not create records, such as prescription-only chats, remain unchanged.

The order RPC accepts the server's service role only after the final migration. It uses the existing pricing function and keeps its five-pending-orders-per-phone rule. The initial storefront limit is **60 new orders in a rolling hour per business**. An order counts for the full hour even if its status changes. Retries of the same order after an uncertain response keep the request ID and do not consume an extra slot. A database lock serializes creation for each business. Different businesses have independent limits.

Supabase Cron runs the existing expiry function every minute. It marks overdue `pending_whatsapp` and `sent_to_whatsapp` orders expired after their 15-minute deadline. It leaves confirmed orders and order history intact.

## Staging and rollout

1. Create a **Managed** Turnstile widget and add the storefront hostnames. The canonical production hostname is `www.storeupfront.com`. The browser widget only becomes visible when interaction is required. Use separate credentials for staging.
2. Set the public `VITE_TURNSTILE_SITE_KEY` in Vercel for the matching environment. Set `TURNSTILE_SECRET_KEY` in the corresponding Supabase project's Edge Function secrets. Keep the secret out of Vite, the repository, and logs. Set `CHECKOUT_ALLOWED_ORIGINS` in Supabase if staging or additional storefront origins are needed. Use comma-separated exact origins, including the scheme and any port, with no paths or trailing slash. The default is `https://www.storeupfront.com`.
3. Use an isolated Supabase staging project. Check that it has the variant-pricing migration and Supabase Cron. Deploy `create-whatsapp-order` with the repository's function configuration. The endpoint is public for guest checkout and verifies the proof before using the platform's server key. Keep preview environment variables scoped to the staging deployment and point both Supabase client variables at staging.
4. In staging, apply `20261211110000_harden_whatsapp_order_creation.sql` first. Check that the current storefront can still place an order. Publish the new preview and check the real challenge, server-calculated variant price, order visibility for the owner, and WhatsApp draft. Apply `20261211120000_lock_whatsapp_order_creation.sql`, repeat checkout, and verify the guest role has lost direct RPC access. Check the Cron run history and confirm overdue unconfirmed orders expire. Use disposable test records.
5. For production, **apply the migrations separately**. A single automated migration push that applies both would close checkout for the legacy frontend before the new build is live. Stage the tested production build without assigning the public hostname. Apply only `20261211110000` and deploy the Edge Function. The legacy path stays available under the same store cap during this transition.
6. Promote the verified build once production keys, domain allowlists, and the Edge Function are ready. Smoke-test checkout on the canonical hostname with a designated test storefront. Observe the new guest checkouts and allow already open tabs a transition window. Apply `20261211120000` to require the verified path, then recheck checkout and the RPC permissions. Any tab still serving the old build at this point must reload.

Before the final migration, the previous production build can be promoted again and still uses the store cap. After the final migration, preserve the service-role-only permission and recover with a verified compatible build. Review actual cron errors, checkout errors, and per-store limits after the rollout.

## Local checks

- `npm test` tests Edge Function handling with simulated Cloudflare and database responses.
- `npm run build` checks TypeScript and builds the storefronts.
- `node tests/checkout-flow.mjs` exercises all five checkout screens with simulated providers. It uses Playwright's installed Chromium by default. Set `CHECKOUT_TEST_BROWSER` to use a local Chromium-based browser executable.
- On a disposable, migrated Supabase database, run `psql -v ON_ERROR_STOP=1 -f tests/db/whatsapp-order-guard.sql`. The test rolls back its fixtures. It checks database grants, variant pricing, the storefront limit, retry behavior, tenant isolation, and expiry.
