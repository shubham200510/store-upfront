begin;

-- gen_random_uuid() is built into supported Supabase PostgreSQL versions.
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null constraint businesses_category_check check (category in (
    'cafe', 'salon', 'sweet_shop', 'cosmetics', 'gym',
    'clothing', 'grocery', 'hotel', 'clinic', 'electronics', 'chemist', 'bar',
    'dry_cleaner', 'education', 'real_estate'
  )),
  tagline text,
  bio text,
  address text,
  city text,
  phone text,
  whatsapp_number text not null,
  instagram_url text,
  google_review_url text,
  google_maps_url text,
  logo_url text,
  cover_image_url text,
  theme_config jsonb not null default '{}'::jsonb,
  timings jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  owner_user_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.sections (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  title text not null,
  subtitle text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (business_id, id)
);

create table public.items (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  section_id uuid not null,
  name text not null,
  description text,
  price numeric(10, 2) not null check (price >= 0 and price <> 'NaN'::numeric),
  unit_label text,
  image_url text,
  is_veg boolean,
  is_bestseller boolean not null default false,
  in_stock boolean not null default true,
  metadata jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint items_section_tenant_fk
    foreign key (business_id, section_id) references public.sections (business_id, id) on delete cascade
);

create table public.gallery_offers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  type text not null check (type in ('offer_banner', 'gallery_photo', 'before_after')),
  title text,
  subtitle text,
  image_url text,
  secondary_image_url text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  event_type text not null check (event_type in (
    'qr_menu_scan', 'qr_review_scan', 'whatsapp_click', 'call_click', 'maps_click'
  )),
  referrer text,
  created_at timestamptz not null default now()
);

-- The slug UNIQUE constraint already creates the slug lookup index.
create index sections_business_sort_idx on public.sections (business_id, sort_order);
create index items_business_section_sort_idx on public.items (business_id, section_id, sort_order);
create index gallery_offers_business_type_idx on public.gallery_offers (business_id, type);
create index analytics_events_business_created_idx on public.analytics_events (business_id, created_at desc);

create trigger set_businesses_updated_at
before update on public.businesses
for each row execute function public.set_updated_at();

create trigger set_items_updated_at
before update on public.items
for each row execute function public.set_updated_at();

-- Close any default Data API grants until the RLS migration installs policies.
revoke all on table
  public.businesses, public.sections, public.items, public.gallery_offers, public.analytics_events
from public, anon, authenticated;

commit;
