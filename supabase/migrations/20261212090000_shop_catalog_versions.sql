begin;

-- Guest pages use the public client. Owner sessions see only their own workspaces.
alter policy "Public reads active businesses" on public.businesses to anon;
alter policy "Public reads active sections" on public.sections to anon;
alter policy "Public reads items in active sections" on public.items to anon;
alter policy "Public reads active gallery and offers" on public.gallery_offers to anon;
alter policy "Public reads active item addons" on public.item_addons to anon;
revoke select on public.businesses from anon;
grant select(id,slug,name,category,tagline,bio,address,city,phone,whatsapp_number,instagram_url,
  google_review_url,google_maps_url,logo_url,cover_image_url,theme_config,timings,is_active,
  accepting_orders,upi_vpa,upi_mcc,created_at,updated_at) on public.businesses to anon;

create index if not exists businesses_owner_name_idx on public.businesses(owner_user_id,name,id);
create index if not exists businesses_name_idx on public.businesses(name,id);
create index if not exists shop_items_sort_idx on public.items(business_id,section_id,sort_order,id);
create index if not exists shop_addons_sort_idx on public.item_addons(business_id,item_id,sort_order,id) where is_active;
create index if not exists shop_media_sort_idx on public.gallery_offers(business_id,sort_order,id) where is_active;
create index if not exists shop_pending_upi_idx on public.orders(business_id,created_at desc,id)
  where payment_method='upi' and received_at is null;
create index if not exists shop_open_orders_idx on public.orders(business_id,created_at desc,id)
  where status not in ('completed','expired','cancelled');

-- Orders must never point at another shop's customer, even from a background import.
create unique index customers_shop_identity_idx on public.customers(business_id,id);
alter table public.orders add constraint orders_shop_customer_fk foreign key(business_id,customer_id)
  references public.customers(business_id,id) on delete set null (customer_id) not valid;
alter table public.orders validate constraint orders_shop_customer_fk;

-- A small public revision is all a live tab needs to check for changes.
create table public.storefront_versions(
  business_id uuid primary key references public.businesses on delete cascade,
  revision uuid not null default gen_random_uuid(),
  layout text not null default 'classic' check (layout in ('classic','editorial','market','studio')),
  layout_version integer not null default 0 check(layout_version>=0)
);
alter table public.storefront_versions enable row level security;
revoke all on public.storefront_versions from public,anon,authenticated;
grant select on public.storefront_versions to anon,authenticated;
create policy live_revisions on public.storefront_versions for select to anon
  using(exists(select 1 from public.businesses b where b.id=business_id and b.is_active));
create policy team_revisions on public.storefront_versions for select to authenticated
  using(public.is_business_owner(business_id));

create table public.storefront_layout_history(
  business_id uuid not null references public.businesses on delete cascade,
  version int not null,
  previous_layout text not null,
  layout text not null,
  changed_at timestamptz not null default now(),
  changed_by uuid not null,
  primary key(business_id,version)
);
alter table public.storefront_layout_history enable row level security;
revoke all on public.storefront_layout_history from public,anon,authenticated;
grant select on public.storefront_layout_history to authenticated;
create policy agency_history on public.storefront_layout_history for select to authenticated
  using ((select auth.jwt()->'app_metadata'->>'role')='super_admin');

create function public.touch_shop_catalog() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if tg_table_name='businesses' then
    if tg_op='INSERT' then
      insert into public.storefront_versions(business_id) values(new.id);
    else
      update public.storefront_versions set revision=gen_random_uuid() where business_id=new.id;
    end if;
  else
    -- Transition tables collapse a bulk change into one notification per affected shop.
    update public.storefront_versions set revision=gen_random_uuid()
      where business_id in (select distinct business_id from changed);
  end if;
  return null;
end $$;

create function public.keep_shop_identity() returns trigger
language plpgsql set search_path='' as $$
begin
  if old.business_id is distinct from new.business_id then
    raise exception 'Catalog rows cannot move between shops' using errcode='23514';
  end if;
  return new;
end $$;
revoke all on function public.keep_shop_identity() from public,anon,authenticated;
revoke all on function public.touch_shop_catalog() from public,anon,authenticated;
create trigger version_business after insert or update on public.businesses
  for each row execute function public.touch_shop_catalog();
insert into public.storefront_versions(business_id) select id from public.businesses;
do $$ declare t text; begin
  foreach t in array array['sections','items','gallery_offers','item_addons'] loop
    execute format('create trigger keep_shop_identity before update of business_id on public.%I
      for each row execute function public.keep_shop_identity()',t);
    execute format('create trigger version_insert after insert on public.%I referencing new table as changed
      for each statement execute function public.touch_shop_catalog()',t);
    execute format('create trigger version_update after update on public.%I referencing new table as changed
      for each statement execute function public.touch_shop_catalog()',t);
    execute format('create trigger version_delete after delete on public.%I referencing old table as changed
      for each statement execute function public.touch_shop_catalog()',t);
  end loop;
  if exists(select 1 from pg_publication where pubname='supabase_realtime') then
    alter publication supabase_realtime add table public.storefront_versions;
  end if;
end $$;

-- Lock only the selected shop. A stale preview cannot overwrite another admin's publication.
create function public.publish_shop_layout(p_shop uuid,p_layout text,p_expected integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare current_row public.storefront_versions; saved public.storefront_versions;
begin
  if auth.uid() is null or (auth.jwt()->'app_metadata'->>'role') is distinct from 'super_admin' then
    raise exception 'Agency access required' using errcode='42501';
  end if;
  select * into strict current_row from public.storefront_versions where business_id=p_shop for update;
  if current_row.layout=p_layout then return to_jsonb(current_row); end if;
  if current_row.layout_version is distinct from p_expected then
    raise exception 'Refresh the theme preview' using errcode='40001';
  end if;
  update public.storefront_versions set revision=gen_random_uuid(),layout=p_layout,layout_version=layout_version+1
    where business_id=p_shop returning * into saved;
  insert into public.storefront_layout_history(business_id,version,previous_layout,layout,changed_by)
    values(p_shop,saved.layout_version,current_row.layout,saved.layout,auth.uid());
  return to_jsonb(saved);
end $$;
revoke all on function public.publish_shop_layout(uuid,text,integer) from public,anon;
grant execute on function public.publish_shop_layout(uuid,text,integer) to authenticated;

-- One statement snapshot for the visible catalog. Never include owner IDs, orders or CRM records.
create function public.read_storefront(p_slug text,p_revision uuid default null)
returns jsonb language sql stable security invoker set search_path='' as $$
  select case when v.revision=p_revision then jsonb_build_object('unchanged',true)
  else jsonb_build_object(
    'revision',v.revision,'layout',v.layout,
    'business',jsonb_build_object(
      'id',b.id,'slug',b.slug,'category',b.category,'name',b.name,'city',b.city,'address',b.address,
      'tagline',b.tagline,'bio',b.bio,'phone',b.phone,'whatsapp_number',b.whatsapp_number,
      'instagram_url',b.instagram_url,'google_maps_url',b.google_maps_url,'google_review_url',b.google_review_url,
      'cover_image_url',b.cover_image_url,'logo_url',b.logo_url,'theme_config',b.theme_config,'timings',b.timings,
      'is_active',b.is_active,'accepting_orders',b.accepting_orders,'upi_vpa',b.upi_vpa,'upi_mcc',b.upi_mcc,
      'created_at',b.created_at,'updated_at',b.updated_at),
    'sections',coalesce((
      select jsonb_agg(to_jsonb(s)||jsonb_build_object('items',coalesce((
        select jsonb_agg(to_jsonb(i)||jsonb_build_object('addons',coalesce((
          select jsonb_agg(to_jsonb(a) order by a.sort_order,a.id) from public.item_addons a
          where a.business_id=b.id and a.item_id=i.id and a.is_active and i.in_stock
        ),'[]')) order by i.sort_order,i.id)
        from public.items i where i.business_id=b.id and i.section_id=s.id
      ),'[]')) order by s.sort_order,s.id)
      from public.sections s where s.business_id=b.id and s.is_active
    ),'[]'),
    'offers',coalesce((select jsonb_agg(to_jsonb(m) order by m.sort_order,m.id)
      from public.gallery_offers m where m.business_id=b.id and m.is_active and m.type='offer_banner'),'[]'),
    'gallery',coalesce((select jsonb_agg(to_jsonb(m) order by m.sort_order,m.id)
      from public.gallery_offers m where m.business_id=b.id and m.is_active and m.type in ('gallery_photo','before_after')),'[]')
  ) end
  from public.businesses b join public.storefront_versions v on v.business_id=b.id
  where b.slug=p_slug and b.is_active;
$$;
revoke all on function public.read_storefront(text,uuid) from public,authenticated;
grant execute on function public.read_storefront(text,uuid) to anon;
commit;
