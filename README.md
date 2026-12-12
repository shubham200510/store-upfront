# StoreUpfront

One React and TypeScript application serves public storefronts, shop owners and platform administrators. Vite builds the site. Supabase provides authentication, Postgres, storage and edge functions.

## Where to make a change

Start with the screen or feature in the middle column. The last column points to the code that reads or saves data.

| Task | Screen or feature | Data and contracts |
| --- | --- | --- |
| Routes, public URLs and QR destinations | [Router](src/App.tsx) · [QR kit](src/features/qr) | [QR links](src/shared/lib/qr.ts) · [Reserved slugs](src/config/reservedSlugs.ts) |
| Public website, demo cards and callback form | [Landing page](src/features/landing) | [Published plans and enquiries](src/data/website.ts) |
| Shop page and offline menu | [Storefront](src/features/storefront) | [Public catalog](src/data/storefront.ts) |
| Category designs and layout selection | [Templates](src/templates) · [Theme studio](src/features/shops/ThemeStudio.tsx) | [Layout versions](src/data/versions.ts) · [Template inputs](src/types/template.ts) |
| Owner dashboard, sales and stock | [Owner route](src/pages/ClientAdminPage.tsx) · [Owner tools](src/features/owner) | [Shop settings and totals](src/data/shops.ts) · [Stock](src/data/catalog.ts) |
| Super Admin, setup, dispatch, pricing and billing | [Admin route](src/pages/SuperAdminPage.tsx) · [Agency tools](src/features/agency) | [Operations and directory](src/data/agency.ts) |
| Sign in, invitations and access | [Authentication](src/features/auth) | [Sign-in service](src/data/auth.ts) · [Profiles and ownership](src/data/accounts.ts) |
| Products, bulk CSV and menu photos | [Catalog](src/features/catalog) · [Import](src/features/catalog/import) | [Catalog writes](src/data/catalog.ts) · [Media](src/data/mediaUpload.ts) |
| AI descriptions, menu drafts and posters | [Menu review](src/features/catalog/import/MenuImport.tsx) · [Posters](src/features/posters) | [Draft requests](src/data/drafts.ts) · [AI function](supabase/functions/catalog-draft) |
| Cart, checkout and UPI | [Checkout](src/features/checkout) | [Place order](src/data/orders.ts) · [Payment status](src/data/instantPayment.ts) · [Gateway](supabase/functions/upi-checkout) |
| Live orders and receipt PDFs | [Orders](src/features/orders) · [PDF generator](src/features/orders/receiptPdf.ts) | [Order management](src/data/shopOrders.ts) |
| Tokens and reminders | [Queue](src/features/queue) | [Queue queries](src/data/queue.ts) · [WhatsApp](supabase/functions/queue-alerts) |
| Loyalty, customer help and reviews | [Customer tools](src/features/customers) · [Reviews](src/features/reviews) | [Customer data](src/data/customers.ts) · [Reply rules](supabase/functions/_shared/reception.ts) |
| Legal content, contacts and consent | [Policy UI](src/features/legal) · [Consent](src/shared/lib/consent.ts) | [Business details](src/config/legal.ts) · [Policy text](src/config/policyText.ts) · [Contact links](src/config/agencyContact.ts) |

## Project boundaries

- [Pages](src/pages) compose routes. [Features](src/features) own their screens, state, forms and feature rules. Put reusable UI, hooks and utilities in [shared](src/shared).
- [Data](src/data) owns table queries, RPCs and edge function calls. Hooks manage subscriptions and cleanup. Keep guest requests on the anonymous client and owner actions on the signed-in client. Enforce permissions in Postgres and server functions.
- [Types](src/types) holds shared TypeScript contracts. [Config](src/config) holds application settings. Credentials for server integrations belong in server secrets.
- [Fixtures](src/fixtures/storefronts) contains example shops. Open the folder named after the shop slug. Edit profile.ts for shop details and catalog.ts for products, services and images. The landing page loads only the profiles. Live shop changes go through the dashboard. Keep customer records out of fixtures and templates.
- [Migrations](supabase/migrations) are ordered history. Add a new migration for schema or access changes and cover it with a [database regression](tests/database). Check with a second shop, a guest and the intended owner.
- [Build helpers](build) generate SEO output. [Public assets](public) retain stable URLs. The application imports browser modules through the @/ alias. Build scripts and edge functions use paths their own runtimes can resolve.

## Local checks

Use Node 24 and run these commands from the repository root.

```sh
npm ci
npm run typecheck
npm test
npm run build
npm run dev
```

Use a local or staging Supabase project for account flows. For a public demo without credentials, leave both Supabase variables unset. Only browser-safe settings belong in VITE variables.

[Unit tests](tests/unit) include module boundaries and demo ownership checks. The [account workflow](.github/workflows/account-flow.yml) builds with disposable Supabase and runs [the integration entry point](tests/account-flow.mjs), including [browser scenarios](tests/browser) and SQL checks. It creates test accounts and rows. Keep it isolated from live shops.

## Operating guides

[Architecture](docs/ARCHITECTURE.md) · [Design](docs/DESIGN_RULES.md) · [Login](docs/CLIENT_AUTH.md) · [Payments](docs/SCAN_PAY.md) · [Live queue](docs/LIVE_QUEUE.md) · [Shop care](docs/SHOP_CARE.md) · [Policy rollout](docs/LEGAL_ROLLOUT.md)
