# Storefront flow verification

Tested the application at `1fc81fb` on 4 December 2026. The run used separate Edge browser contexts, PostgreSQL 17.12, PostgREST 16.6 and the repository migrations in a fresh local database. The production frontend build used the enforcing headers from `vercel.json`. Supabase Auth responses and identity tables were test fixtures. PostgREST processed the actual signed requests and PostgreSQL ran the application functions, transactions and row-level policies.

| Scenario | Observed result |
| --- | --- |
| A · Catalog and recovery | The owner changed the item name and price through the catalog editor. The open customer page showed the new data in 4.166 s with a 5 s polling interval. After a second edit while offline, reconnect showed ₹17 in 49 ms. PostgreSQL restarted from the same data directory and still held ₹17. |
| B · Last unit | Two separate carts submitted through Save order. Both requests were held until both browsers had submitted, then released together. One browser saw the saved-order message and the other saw the availability error. The database had one order and stock zero. Replaying the winning request returned its original order ID. |
| C · Private orders | A signed-in buyer placed an order and received zero rows when reading it back. **This requirement fails on the baseline.** Orders have no buyer ID. The other customer's direct order read and private order-feed RPC both returned zero rows. Their direct catalog update changed zero rows and the price remained ₹17. The application uses polling for private orders and exposes no private order subscription. |
| D · Session lifecycle | Owner sign-in opened the dashboard. An expired database session lost access to private order rows. After the logout endpoint acknowledged revocation, the previous bearer token also returned zero private rows. The browser returned to login when an expired session could not renew. The SDK completed a recovery PKCE exchange with the fixture and removed the callback query. PostgREST rejected an expired JWT and one signed with an untrusted key with HTTP 401. |
| E · Browser protection | The label `Tea <small> & ginger` appeared literally in the owner catalog and customer storefront. The customer DOM contained no nested small element in that label. Login, live updates and checkout ran under the enforcing CSP, with zero recorded policy violations across the tested pages. |
| F · Consent and payments | Across four QR scans, the analytics row count increased by 0 before a choice, 0 after rejection, 1 after acceptance and 0 after withdrawal. The saved preference survived navigation. The checkout saves an order and opens WhatsApp. There is no payment webhook or payment-state transition to exercise. |
| G · Tooling | Standalone TypeScript checking and the production build passed. Six of seven scenario subtests passed. The buyer's own-order assertion ran and failed as an explicit Node test TODO. Node therefore exited successfully. The baseline has no lint script or pre-existing test command. Running `npm run lint` produced “Missing script: lint”. |

**Deployment check.** On the protected Vercel preview of the tested application commit, `/login` returned HTML with HTTP 200, an enforcing CSP, `frame-ancestors 'none'`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, Permissions Policy and HSTS. Its JavaScript entry returned HTTP 200 with a JavaScript MIME type and `X-Content-Type-Options: nosniff`. [Application preview](https://store-upfront-ljfxl0fxt-shubham200510s-projects.vercel.app/login)

**Authentication coverage.** The local owner session set zero cookies. The application authenticates API writes with bearer tokens, so application session cookie attributes and cookie-authenticated CSRF checks do not apply to this flow. The fixture supplies password and recovery responses and simulates refresh rejection and server revocation. Live Google OAuth, email delivery, provider key rotation, and hosted issuer/audience configuration still need an isolated provider environment.

## Reproduce

Use Node.js 22, npm, PostgreSQL 17 client/server binaries including `initdb` and `pg_ctl`, PostgREST 16 and Chromium or Edge. The test creates an isolated cluster, picks loopback ports, builds the frontend in a temporary directory and stops the services on completion. Run as an ordinary user capable of starting PostgreSQL.

1. Run `npm ci`.
2. Set `PG_BIN` to the PostgreSQL bin directory if its tools are outside PATH. On Windows also put that directory on PATH so PostgREST can load libpq. Set `POSTGREST_BIN` to the executable if it is outside PATH.
3. For installed Microsoft Edge set `TEST_BROWSER_CHANNEL=msedge`. For bundled Chromium, install the browser with `npx playwright-core install chromium`.
4. Run `npm test`, `npx tsc --noEmit` and `npm run build`. Inspect the buyer-history TODO even when the test process exits successfully.

The timing figures are from the final local run. Customer networks and hosted services add their own latency.
