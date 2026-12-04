begin;

-- A single SQL statement reads the published catalog at one MVCC snapshot.
create function public.get_storefront_snapshot(p_slug text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'business', jsonb_set(to_jsonb(b), '{owner_user_id}', 'null'::jsonb),
    'sections', coalesce((
      select jsonb_agg(
        to_jsonb(s) || jsonb_build_object('items', coalesce((
          select jsonb_agg(
            to_jsonb(i) || jsonb_build_object('in_stock', i.in_stock and i.stock_quantity is distinct from 0)
            order by i.sort_order, i.id
          )
          from public.items i
          where i.business_id = b.id and i.section_id = s.id
        ), '[]'::jsonb))
        order by s.sort_order, s.id
      )
      from public.sections s
      where s.business_id = b.id and s.is_active
    ), '[]'::jsonb),
    'offers', coalesce((
      select jsonb_agg(to_jsonb(g) order by g.sort_order, g.id)
      from public.gallery_offers g
      where g.business_id = b.id and g.is_active and g.type = 'offer_banner'
    ), '[]'::jsonb),
    'gallery', coalesce((
      select jsonb_agg(to_jsonb(g) order by g.sort_order, g.id)
      from public.gallery_offers g
      where g.business_id = b.id and g.is_active and g.type in ('gallery_photo', 'before_after')
    ), '[]'::jsonb)
  )
  from public.businesses b
  where b.slug = p_slug and b.is_active;
$$;

revoke all on function public.get_storefront_snapshot(text) from public, anon, authenticated;
grant execute on function public.get_storefront_snapshot(text) to anon, authenticated;

-- Keep client-generated idempotency keys and original requests out of the order feed.
revoke select on public.orders from authenticated;
grant select (id, business_id, currency, total, created_at) on public.orders to authenticated;

create function public.get_recent_store_orders(p_business_id uuid)
returns table (id uuid, business_id uuid, total numeric, currency text, created_at timestamptz)
language plpgsql
stable
security invoker
set search_path = ''
as $$
begin
  perform set_config('response.headers', '[{"Cache-Control":"private, no-store"}]', true);
  return query
    select o.id, o.business_id, o.total, o.currency, o.created_at
    from public.orders o
    where o.business_id = p_business_id and (select auth.uid()) is not null
    order by o.created_at desc, o.id
    limit 20;
end;
$$;

revoke all on function public.get_recent_store_orders(uuid) from public, anon, authenticated;
grant execute on function public.get_recent_store_orders(uuid) to authenticated;

commit;
