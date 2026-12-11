# WhatsApp order protection

The five database-backed checkouts (cafe, grocery, sweet shop, cosmetics, chemist) call the `create-whatsapp-order` Edge Function. It validates a one-use Cloudflare Turnstile proof for the storefront hostname and the `whatsapp_order` action. Checkout cannot create an order when verification is unavailable. Direct WhatsApp links which do not create records, such as prescription-only chats, remain unchanged.

The order RPC accepts the server's service role only. It uses the existing pricing function and keeps its five-pending-orders-per-phone rule. The initial storefront limit is **60 new orders in a rolling hour per business**. An order counts for the full hour even if its status changes. Retries of the same order after an uncertain response keep the request ID and do not consume an extra slot. A database lock serializes creation for each business. Different businesses have independent limits.

Supabase Cron runs the existing expiry function every minute. It marks overdue `pending_whatsapp` and `sent_to_whatsapp` orders expired after their 15-minute deadline. It leaves confirmed orders and order history intact.

## Staging and rollout

1. Create a **Managed** Turnstile widget and add the storefront hostnames. The canonical production hostname is `www.storeupfront.com`. The browser widget only becomes visible when interaction is required. Use separate credentials for staging.
2. Set the public `VITE_TURNSTILE_SITE_KEY` in Vercel for the matching environment. Set `TURNSTILE_SECRET_KEY` in the corresponding Supabase project's Edge Function secrets. Keep the secret out of Vite, the repository, and logs. Set `CHECKOUT_ALLOWED_ORIGINS` in Supabase if staging or additional storefront origins are needed. Use comma-separated exact origins, including the scheme and any port, with no paths or trailing slash. The default is `https://www.storeupfront.com`.
3. Confirm that the database has the variant-pricing migration and that Supabase Cron is available. In staging, apply the migration and deploy `create-whatsapp-order` using the repository's function configuration. The endpoint is public for guest checkout and verifies the proof before using the platform's server key.
4. Deploy the matching Vercel build. Coordinate production as a single release because the migration immediately closes the old browser RPC. During the cutover, the previous frontend can no longer create an order. Stale tabs must reload. Stage and test the release before scheduling this cutover.
5. In staging, place an actual order from the storefront using the staging widget, verify the owner sees the order and the stored variant price, and confirm the WhatsApp draft opens. Check the Cron run history and verify that an unconfirmed order expires. Check that checkout shows a retry message after a provider interruption. Review the per-store limit after observing legitimate peak traffic.

Keep the service-role-only database permission when rolling back a frontend or Edge Function release. An old frontend which calls the public order RPC cannot create orders once this migration is applied. Recover by rolling forward to a compatible build or disabling checkout while fixing the deployment.

## Local checks

- `npm test` tests Edge Function handling with simulated Cloudflare and database responses.
- `npm run build` checks TypeScript and builds the storefronts.
- `node tests/checkout-flow.mjs` exercises all five checkout screens with simulated providers. It uses Playwright's installed Chromium by default. Set `CHECKOUT_TEST_BROWSER` to use a local Chromium-based browser executable.
- On a disposable, migrated Supabase database, run `psql -v ON_ERROR_STOP=1 -f tests/db/whatsapp-order-guard.sql`. The test rolls back its fixtures. It checks database grants, variant pricing, the storefront limit, retry behavior, tenant isolation, and expiry.
