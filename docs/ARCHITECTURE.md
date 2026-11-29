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
