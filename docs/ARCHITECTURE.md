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

## Security boundaries

- The browser uses only the Supabase public key. Server/service-role keys are restricted to Edge Functions.
- Public catalogue reads run through a guest client even when an owner is signed in.
- The anonymous role cannot select `businesses.owner_user_id`; public code selects an explicit field allowlist.
- Dashboard route guards are navigation UX only. Database RLS and protected-column triggers are the authorization boundary.
- Owner assignment requires a verified matching identity or a super-admin action; editable profile metadata cannot grant ownership.
- Every pull request and `main` push runs type checking, unit tests, and a production build.

## Release workflow

1. Add schema changes as a new forward-only migration; never edit an applied migration.
2. Run `npm run check` before opening a pull request.
3. Test auth/RLS changes against a disposable local Supabase instance with `tests/account-flow.mjs`.
4. Review the migration and deploy it before the frontend that depends on it.
5. Deploy the frontend only after the quality workflow passes.

This document describes the implemented foundation. Product modules should preserve these boundaries.
