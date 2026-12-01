begin;

-- Expand the existing check for databases already on migration 003.
alter table public.businesses
  drop constraint if exists businesses_category_check,
  add constraint businesses_category_check check (category in (
    'cafe', 'salon', 'sweet_shop', 'cosmetics', 'gym',
    'clothing', 'grocery', 'hotel', 'clinic', 'electronics', 'chemist', 'bar',
    'dry_cleaner', 'education', 'real_estate'
  ));

commit;
