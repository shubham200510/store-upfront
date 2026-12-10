begin;

-- Public storefront requests need presentation fields, never the owner's auth UUID.
-- Authenticated users retain the table-level grant required by owner/admin dashboards.
revoke select on table public.businesses from anon;
grant select (
  id, slug, name, category, tagline, bio, address, city, phone, whatsapp_number,
  instagram_url, google_review_url, google_maps_url, logo_url, cover_image_url,
  theme_config, timings, is_active, created_at, updated_at
) on table public.businesses to anon;

-- Anonymous analytics must only target a currently published storefront. This prevents
-- callers from writing events against private or disabled tenants discovered elsewhere.
drop policy if exists "Public records analytics events" on public.analytics_events;
create policy "Public records analytics for active businesses" on public.analytics_events
for insert to anon, authenticated
with check (
  char_length(coalesce(referrer, '')) <= 2048
  and exists (
    select 1
    from public.businesses business
    where business.id = analytics_events.business_id
      and business.is_active
  )
);

commit;
