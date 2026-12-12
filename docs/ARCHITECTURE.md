# Architecture

## Multi-tenant configuration

One React application serves every business. The public route resolves the tenant by its unique slug and loads the published tenant configuration from Supabase. The data layer assembles the business profile, enabled sections, ordered items, and gallery or offer content into typed `TemplateProps`. The template receives all tenant content through those props, including contact details, menus, prices, and review destinations.

`TemplateRouter` looks up the business's configured template key in an application-owned, typed registry. Every registry entry accepts `TemplateProps`. Unknown or unpublished slugs show a public 404 state. An unsupported template key falls back to the business category. An unknown category shows a controlled error state.

## Routes

| Route | Responsibility |
| --- | --- |
| `/:slug` | Render the published business using its configured template. |
| `/r/:slug/:type` | Resolve an allowlisted action for the published business and redirect to its configured destination. Review QR codes encode the Google Review URL directly. |
| `/super-admin` | Give authorized platform administrators access to business onboarding and configuration. |
| `/manage` | Give authenticated business operators access to the tenants they are allowed to manage. |

## Supabase tables

| Table | Responsibility |
| --- | --- |
| `businesses` | Tenant identity, slug, profile, template selection, and publication state. |
| `sections` | Tenant-owned section configuration, visibility, and display order. |
| `items` | Tenant-owned entries associated with a section, such as menu items or services. |
| `gallery_offers` | Tenant-owned gallery media and offer content. |
| `analytics_events` | Tenant-scoped event records for visits and supported actions. |

Scope tenant-owned records to the business. Enforce publication and tenant access in Supabase row-level security. React route guards guide navigation. Supabase policies enforce access to the underlying records. Keep privileged Supabase keys on the server.

## Catalog reads and theme publishing

A customer page always uses the guest client, even when an owner has a session. The
`read_storefront` call resolves a single live slug and reads the active catalog in
one database snapshot. Only public business fields are returned. Treat all fields
on public catalog rows as customer-visible. Keep internal costs and notes in
separate restricted tables.

Each business has an independent row in `storefront_versions`. A catalog statement
changes the revision for each affected business. A subscribed page coalesces events,
checks the revision on becoming visible and checks every 30 seconds while visible.
An unchanged result reuses the current snapshot. An interrupted refresh retains the
last good page. Checkout must always revalidate stock, availability and totals.
A full catalog is still fetched on a revision change. Measure payload sizes and query
latency before onboarding large catalogs.

Super admins open All shops, choose Manage and select a layout in Theme studio.
The preview uses that workspace's catalog and disables customer actions. Apply uses
a row lock and the expected layout version. The database records the prior layout,
actor and timestamp in the same transaction. To revert, select Preview previous and
apply that design. Changing the layout leaves catalog IDs, category actions, QR URLs,
payment details and shop publication status untouched.

Directory search and queue pages return ten results at a time. Overview also includes
up to five pending setups. Counts are computed in SQL. Search can still scan many
records. Collection CSV export reads the full ledger in batches on demand.

## Release checks for the two December 12 migrations

Run the following on staging first. Resolve any mismatches with verified tenant
records before validation. The migration fails on inconsistent data.

```sql
select o.id, o.business_id, c.business_id as customer_shop
from public.orders o left join public.customers c on c.id=o.customer_id
where o.customer_id is not null and c.business_id is distinct from o.business_id;
```

1. Rehearse after all December 11 migrations with a backup and a tested restore.
   Schedule a coordinated app and database switch. The old client requests
   all business fields and loses access when the new guest column permissions apply.
   The new client needs both RPC migrations. Keep old builds away from the upgraded
   database, including on rollback.
2. Run the account flow against the disposable CLI project. Verify two owner sessions,
   guest checkout, per-shop publishing and a previous-layout restore. Check an already
   open customer tab with Realtime enabled and again with polling only.
3. On staging, measure p95 read and checkout latency, errors, lock waits and database
   connections under expected peak traffic. Include concurrent shops, bulk imports
   and a slow network. Compare with the pre-release baseline before increasing traffic.
   The fixture tests cover correctness and rendering. They do not establish capacity.

## Shop foundation rollout

Apply `20261211120000_shop_foundation.sql` before releasing this frontend. On a
staging copy, check existing add-ons with the following read-only query. Any
result needs owner attribution before applying the migration; the migration
aborts on inconsistent data and never rewrites it.

```sql
select a.id, a.business_id as addon_shop, i.business_id as item_shop
from public.item_addons a join public.items i on i.id = a.item_id
where a.business_id <> i.business_id;
```

Run `tests/database/shop-foundation.sql` on the migrated test database. It uses two
synthetic shops in a rolled-back transaction and exercises owner permissions,
starter retries, the draft quota and the add-on foreign key.

An empty shop catalog can apply its category starter once from Catalog & Offers.
The operation creates shop-owned section rows in one transaction. Owners can
rename them and supply their own prices and items.

For a Gemini free-tier pilot, use an eligible Google AI Studio project with billing disabled. Set
`CATALOG_AI_PROVIDER=gemini` and `GEMINI_API_KEY` in Supabase Edge Function secrets. The default is
`gemini-3.5-flash-lite`; an explicit `CATALOG_AI_MODEL` overrides it. Set the model when switching providers.
On a new project with just GEMINI_API_KEY, the function detects Gemini. If both providers have
keys, explicitly select Gemini to avoid using the existing OpenAI configuration. Never put these keys
in VITE variables. Use the same deployment and frontend flag as below for either provider.
Quota or provider failures leave manual entry and simple price-list paste available. The function calls only
the configured provider. Only public catalog sources should be submitted to a free-tier model.

For existing OpenAI deployments, configure `OPENAI_API_KEY` and `CATALOG_AI_MODEL` as
Supabase Edge Function secrets. Choose a model available to that account that
supports Chat Completions and max_completion_tokens. Deploy `catalog-draft`,
then build the frontend with `VITE_CATALOG_AI_ENABLED=true`. Item descriptions use only the item name. Bulk imports use the submitted public source. Each shop gets 20 attempts per UTC day, including
provider failures. The owner previews the suggestion, chooses Use this draft,
then saves the item. Disable the UI flag and remove the function secret to
turn off both the UI and server-side generation.

### Status posters

The owner can choose an in-stock item or variant from an active section. The item, price,
editable text, QR and PNG download work locally even without a model. English, Hindi and
Gujarati change the default caption and scan instructions. Product names stay as listed.
With the AI flag enabled, a caption suggestion uses the shared daily quota. The server
checks shop access, looks up the published item and sends its name and a language instruction.
Only the owner can apply a suggestion. The provider cannot write prices or publish the poster.
The AI caption button is disabled for clinic, pharmacy and bar categories. No automatic posting.
Use public catalog content only. Avoid customer details, medical records or confidential information.
Review provider terms and quotas before rollout. A per-shop cap does not reserve provider capacity.

### Bulk menus and order receipts

Apply `20261211140000_menu_import_receipt.sql` after the shop foundation
migration. Redeploy the updated `catalog-draft` function with a model that
supports images and JSON responses for menu extraction. Menu previews share
the existing per-shop daily quota. The owner chooses a photo or pastes text,
checks up to 80 rows and supplies missing prices before saving. Imports lock
only the target shop and commit as a batch. A repeat import skips existing
names within the same section, including entries with a different price.
Edit those prices in the catalog editor.

Orders → Download bill PDF or Order receipt → Prepare PDF receipt loads one authorized order with its saved line
prices, add-ons and totals. PDF generation runs on the owner's device.
Download works independently of file sharing. On supported devices the owner
can select WhatsApp and the recipient in the native share sheet. Both documents use the saved order number and totals and include a bank reference after shop confirmation. These order bills do not calculate GST.
