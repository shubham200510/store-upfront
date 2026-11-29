begin;

alter table public.businesses enable row level security;
alter table public.sections enable row level security;
alter table public.items enable row level security;
alter table public.gallery_offers enable row level security;
alter table public.analytics_events enable row level security;

grant select on table public.businesses, public.sections, public.items, public.gallery_offers to anon;
grant insert on table public.analytics_events to anon;

-- Authenticated owners and admins share this role. RLS scopes each operation.
grant select, insert, update, delete on table
  public.businesses, public.sections, public.items, public.gallery_offers, public.analytics_events
to authenticated;

create policy "Public reads active businesses" on public.businesses
for select to anon, authenticated
using (is_active);

create policy "Public reads active sections" on public.sections
for select to anon, authenticated
using (
  is_active
  and exists (
    select 1 from public.businesses b where b.id = sections.business_id and b.is_active
  )
);

create policy "Public reads items in active sections" on public.items
for select to anon, authenticated
using (
  exists (
    select 1
    from public.sections s
    join public.businesses b on b.id = s.business_id
    where s.id = items.section_id and s.business_id = items.business_id
      and s.is_active and b.is_active
  )
);

create policy "Public reads active gallery and offers" on public.gallery_offers
for select to anon, authenticated
using (
  is_active
  and exists (
    select 1 from public.businesses b where b.id = gallery_offers.business_id and b.is_active
  )
);

create policy "Public records analytics events" on public.analytics_events
for insert to anon, authenticated
with check (true);

create policy "Owners read their business" on public.businesses
for select to authenticated
using (owner_user_id = (select auth.uid()));

create policy "Owners update their business" on public.businesses
for update to authenticated
using (owner_user_id = (select auth.uid()))
with check (owner_user_id = (select auth.uid()));

create policy "Owners manage their sections" on public.sections
for all to authenticated
using (
  exists (
    select 1 from public.businesses b
    where b.id = sections.business_id and b.owner_user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1 from public.businesses b
    where b.id = sections.business_id and b.owner_user_id = (select auth.uid())
  )
);

create policy "Owners manage their items" on public.items
for all to authenticated
using (
  exists (
    select 1 from public.businesses b
    where b.id = items.business_id and b.owner_user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1 from public.businesses b
    where b.id = items.business_id and b.owner_user_id = (select auth.uid())
  )
);

create policy "Owners manage their gallery and offers" on public.gallery_offers
for all to authenticated
using (
  exists (
    select 1 from public.businesses b
    where b.id = gallery_offers.business_id and b.owner_user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1 from public.businesses b
    where b.id = gallery_offers.business_id and b.owner_user_id = (select auth.uid())
  )
);

create policy "Owners read their analytics" on public.analytics_events
for select to authenticated
using (
  exists (
    select 1 from public.businesses b
    where b.id = analytics_events.business_id and b.owner_user_id = (select auth.uid())
  )
);

create policy "Super admins manage businesses" on public.businesses
for all to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin')
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin');

create policy "Super admins manage sections" on public.sections
for all to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin')
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin');

create policy "Super admins manage items" on public.items
for all to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin')
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin');

create policy "Super admins manage gallery and offers" on public.gallery_offers
for all to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin')
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin');

create policy "Super admins manage analytics" on public.analytics_events
for all to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin')
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin');

commit;
