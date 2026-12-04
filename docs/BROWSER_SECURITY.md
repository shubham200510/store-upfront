# Storefront browser policy

Vercel applies the headers in `vercel.ts` to all paths. The existing script, framing, form and base restrictions always enforce. The expanded policy defaults to report-only. Set `STOREFRONT_CSP_MODE=enforce` on an isolated preview to exercise enforcement before promotion. Both modes derive the HTTPS API origin from the deployment's `VITE_SUPABASE_URL`. Inspect CSP violations in browser DevTools. Reports stay in the browser.

| Integration | When and what it receives |
| --- | --- |
| Vercel | Page and bundled asset requests, IP address and ordinary HTTP metadata. JS and CSS are built from the npm lockfile and served by the storefront. |
| Configured Supabase project | Auth requests, catalog reads and periodic refreshes, order submissions, authorized admin changes. Interaction analytics send business ID and event type. OAuth starts with a top-level redirect through Supabase to Google. |
| Google Fonts | On page load, stylesheet requests to fonts.googleapis.com and font files from fonts.gstatic.com expose ordinary connection metadata. The stylesheet varies by browser. |
| Unsplash and merchant image hosts | Requests for displayed image URLs expose the requested path and connection metadata. Existing merchants may choose their own HTTPS image host. This scheme permission is limited to images. The CSS grain texture uses a local data URI. |
| WhatsApp | Following an order or inquiry link opens wa.me with the shop number and composed message, which can include items, prices, order reference, name, address or note. |
| Maps, Google Reviews and Instagram | Following a store link opens its configured destination. Review destinations pass a separate Google URL check. |

Product descriptions, search terms and admin form previews use React text or input values. Generated SEO pages HTML-escape metadata and escape opening angle brackets in JSON-LD. Browser SEO updates use DOM properties and JSON text. There is no customer-authored HTML renderer, executable third-party script, embedded payment widget or cross-origin frame in the shopping flow. Google Fonts CSS is negotiated, so it has no immutable SRI digest. Inline style attributes support tenant themes and motion. All executable scripts come from the storefront origin.

Set `STOREFRONT_ALLOWED_ORIGINS` in each phone-login function environment to a comma-separated list of exact storefront origins. Production defaults to the apex and www storefront domains. Local and staging deployments need their own origins. Responses vary on Origin and do not enable cookie credentials.

To validate a preview, use an isolated Supabase project. Inspect both the HTML and built JavaScript response headers, complete test sign-in and order submission, and edit an item while its storefront is open. Exercise these flows first in report-only mode and again with enforcement. HSTS is supplied by Vercel. Both custom production domains served it over HTTPS during the review.
