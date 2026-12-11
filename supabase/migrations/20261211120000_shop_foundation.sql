begin;

alter table public.items add constraint items_tenant_id_key unique (business_id, id);
alter table public.item_addons add constraint addons_item_tenant_fk
  foreign key (business_id, item_id) references public.items (business_id, id) on delete cascade;

-- Each starter pack creates fresh rows. The business lock serializes simultaneous activations.
create function public.apply_catalog_starter(p_business_id uuid, p_titles text[])
returns setof public.sections language plpgsql security invoker set search_path = '' as $$
begin
  perform 1 from public.businesses where id = p_business_id
    and public.is_business_owner(p_business_id) for update;
  if not found then raise exception 'Shop access required' using errcode = '42501'; end if;
  if coalesce(cardinality(p_titles), 0) not between 1 and 12 or exists (
    select 1 from unnest(p_titles) s where s is null or length(trim(s)) not between 1 and 80
  ) then raise exception 'Invalid starter sections'; end if;
  if exists (select 1 from public.sections where business_id = p_business_id) then
    raise exception 'This catalog already has sections. Refresh to see them.';
  end if;
  return query insert into public.sections(business_id, title, sort_order)
    select p_business_id, trim(s.title), (s.position - 1)::int
    from unnest(p_titles) with ordinality as s(title, position) returning *;
end;
$$;

-- One counter per business; concurrent requests compete for the same daily budget.
create table public.shop_ai_usage (
  business_id uuid primary key references public.businesses(id) on delete cascade,
  usage_day date not null, requests integer not null check (requests between 1 and 20)
);
alter table public.shop_ai_usage enable row level security;
revoke all on public.shop_ai_usage from public, anon, authenticated;
create function public.reserve_shop_ai_draft(p_business_id uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare today date := (now() at time zone 'UTC')::date;
begin
  if auth.uid() is null or not public.is_business_owner(p_business_id)
  then raise exception 'Shop access required' using errcode = '42501'; end if;
  insert into public.shop_ai_usage as u values (p_business_id, today, 1)
  on conflict (business_id) do update set usage_day = today,
    requests = case when u.usage_day = today then u.requests + 1 else 1 end
    where u.usage_day < today or (u.usage_day = today and u.requests < 20);
  return found;
end;
$$;
revoke all on function public.apply_catalog_starter(uuid,text[]), public.reserve_shop_ai_draft(uuid) from public, anon;
grant execute on function public.apply_catalog_starter(uuid,text[]), public.reserve_shop_ai_draft(uuid) to authenticated;

create function public.shop_event_counts(p_business_id uuid)
returns table(event text, count bigint) language sql stable security invoker set search_path = '' as $$
  select event_type, count(*) from public.analytics_events
  where business_id = p_business_id and created_at between now() - interval '30 days' and now()
  group by event_type;
$$;
revoke all on function public.shop_event_counts(uuid) from public, anon;
grant execute on function public.shop_event_counts(uuid) to authenticated;
commit;
