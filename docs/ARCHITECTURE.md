# Architecture

## Multi-tenant configuration

One React application serves every business. The public route resolves the tenant by its unique slug and loads the published tenant configuration from Supabase. The data layer assembles the business profile, enabled sections, ordered items, and gallery or offer content into typed `TemplateProps`. The template receives all tenant content through those props, including contact details, menus, prices, and review destinations.

`TemplateRouter` looks up the business's configured template key in an application-owned, typed registry. Every registry entry accepts `TemplateProps`. Unknown or unpublished slugs show a public 404 state. An unsupported template key shows a controlled error state.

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

This document describes the target architecture for later implementation.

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

Run `tests/shop-foundation.sql` on the migrated test database. It uses two
synthetic shops in a rolled-back transaction and exercises owner permissions,
starter retries, the draft quota and the add-on foreign key.

An empty shop catalog can apply its category starter once from Catalog & Offers.
The operation creates shop-owned section rows in one transaction. Owners can
rename them and supply their own prices and items.

For a Gemini free-tier pilot, use an eligible Google AI Studio project with billing disabled. Set
`CATALOG_AI_PROVIDER=gemini` and `GEMINI_API_KEY` in Supabase Edge Function secrets. The default is
`gemini-3.5-flash-lite`; an explicit `CATALOG_AI_MODEL` overrides it. Set the model when switching providers.
Quota or provider failures leave manual entry and simple price-list paste available. The function calls only
the configured provider. Only public catalog sources should be submitted to a free-tier model.

For existing OpenAI deployments, configure `OPENAI_API_KEY` and `CATALOG_AI_MODEL` as
Supabase Edge Function secrets. Choose a model available to that account that
supports Chat Completions and max_completion_tokens. Deploy `catalog-draft`,
then build the frontend with `VITE_CATALOG_AI_ENABLED=true`. Item descriptions use only the item name. Bulk imports use the submitted public source. Each shop gets 20 attempts per UTC day, including
provider failures. The owner previews the suggestion, chooses Use this draft,
then saves the item. Disable the UI flag and remove the function secret to
turn off both the UI and server-side generation.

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
