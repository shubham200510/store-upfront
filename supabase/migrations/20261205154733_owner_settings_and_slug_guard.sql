begin;

-- Reserved routes and malformed slugs must never become storefront slugs.
-- Keep the reserved list in sync with src/lib/reservedSlugs.ts.
-- NOT VALID enforces the rules for every new or changed row without scanning existing data.
-- After checking that no live storefront uses a rejected slug, run:
--   alter table public.businesses validate constraint businesses_slug_format_check;
--   alter table public.businesses validate constraint businesses_slug_not_reserved;
alter table public.businesses
  add constraint businesses_slug_format_check
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) between 3 and 60) not valid,
  add constraint businesses_slug_not_reserved
    check (slug not in ('api', 'assets', 'login', 'manage', 'r', 'reset-password', 'signup', 'super-admin')) not valid;

-- Owners may edit their profile, hours, theme and links, but the agency controls the storefront's
-- identity and billing state. Row-level security cannot restrict columns, so a trigger does.
create function public.protect_business_agency_columns()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  caller uuid := auth.uid();
  is_agency boolean := coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'super_admin';
begin
  -- No end-user session (SQL editor, migrations, service role) or an agency administrator.
  if caller is null or is_agency then return new; end if;

  if new.slug is distinct from old.slug then
    raise exception 'Only the agency can change the storefront slug' using errcode = '42501';
  end if;
  if new.category is distinct from old.category then
    raise exception 'Only the agency can change the business category' using errcode = '42501';
  end if;
  if new.is_active is distinct from old.is_active then
    raise exception 'Only the agency can publish or unpublish a storefront' using errcode = '42501';
  end if;
  -- The only permitted ownership change is claim_matching_business() assigning an unowned storefront.
  if new.owner_user_id is distinct from old.owner_user_id
     and not (old.owner_user_id is null and new.owner_user_id = caller) then
    raise exception 'Only the agency can reassign a storefront owner' using errcode = '42501';
  end if;

  return new;
end;
$$;

revoke all on function public.protect_business_agency_columns() from public, anon, authenticated;

create trigger protect_business_agency_columns
before update on public.businesses
for each row execute function public.protect_business_agency_columns();

commit;
