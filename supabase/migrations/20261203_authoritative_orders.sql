begin;

alter table public.items add column stock_quantity integer
  check (stock_quantity >= 0);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete restrict,
  request_id uuid not null,
  request_lines jsonb not null,
  currency text not null default 'INR' check (currency = 'INR'),
  total numeric(16, 2) not null default 0 check (total between 0 and 99999999999999.99),
  created_at timestamptz not null default now(),
  unique (business_id, request_id)
);

create index orders_business_created_idx on public.orders (business_id, created_at desc, id);

create table public.order_lines (
  order_id uuid not null references public.orders (id) on delete cascade,
  line_number integer not null,
  item_id uuid not null,
  item_name text not null,
  variant_id text,
  variant_name text,
  quantity integer not null check (quantity between 1 and 99),
  unit_price numeric(10, 2) not null check (unit_price between 0 and 99999999.99),
  currency text not null check (currency = 'INR'),
  primary key (order_id, line_number)
);

alter table public.orders enable row level security;
alter table public.order_lines enable row level security;
revoke all on public.orders, public.order_lines from public, anon, authenticated;
grant select on public.orders, public.order_lines to authenticated;

create policy "Operators read their orders" on public.orders for select to authenticated
using (
  (select auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin'
  or exists (select 1 from public.businesses b where b.id = business_id and b.owner_user_id = (select auth.uid()))
);

create policy "Operators read their order lines" on public.order_lines for select to authenticated
using (exists (select 1 from public.orders o where o.id = order_id));

create function public.submit_store_order(p_business_id uuid, p_request_id uuid, p_lines jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  saved_order public.orders%rowtype;
  catalog_item public.items%rowtype;
  line record;
  variant jsonb;
  variant_name text;
  current_price numeric;
  running_total numeric := 0;
begin
  if p_business_id is null or p_request_id is null or jsonb_typeof(p_lines) is distinct from 'array'
    or pg_column_size(p_lines) > 20000 then
    raise exception 'Invalid order request.' using errcode = '22023';
  end if;
  if jsonb_array_length(p_lines) not between 1 and 40 then
    raise exception 'Invalid order request.' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_business_id::text || ':' || p_request_id::text, 0));
  select * into saved_order from public.orders where business_id = p_business_id and request_id = p_request_id;
  if found then
    if saved_order.request_lines <> p_lines then
      raise exception 'This order reference belongs to a different basket.' using errcode = '22023';
    end if;
    return saved_order.id;
  end if;

  perform 1 from public.businesses where id = p_business_id and is_active for share;
  if not found then
    raise exception 'This storefront is unavailable.' using errcode = 'P0001';
  end if;

  insert into public.orders (business_id, request_id, request_lines)
  values (p_business_id, p_request_id, p_lines) returning * into saved_order;

  for line in
    select x.*, row_number() over ()::integer as position
    from jsonb_to_recordset(p_lines) x(item_id uuid, variant_id text, quantity integer, expected_price numeric)
    order by item_id, variant_id nulls first
  loop
    if line.item_id is null or line.quantity is null or line.quantity not between 1 and 99
      or line.expected_price is null or line.expected_price not between 0 and 99999999.99
      or length(line.variant_id) > 128 then
      raise exception 'Invalid order line.' using errcode = '22023';
    end if;

    select i.* into catalog_item
    from public.items i
    join public.sections s on s.id = i.section_id and s.business_id = i.business_id
    where i.id = line.item_id and i.business_id = p_business_id and s.is_active
    for update of i for share of s;

    if not found or not catalog_item.in_stock or catalog_item.stock_quantity < line.quantity then
      raise exception 'An item in your basket is no longer available in that quantity.' using errcode = 'P0001';
    end if;

    current_price := catalog_item.price;
    variant_name := null;
    if line.variant_id is not null then
      select entry into variant
      from jsonb_array_elements(case when jsonb_typeof(catalog_item.metadata -> 'variants') = 'array'
        then catalog_item.metadata -> 'variants' else '[]'::jsonb end) entry
      where entry ->> 'id' = line.variant_id
      limit 1;
      if not found or jsonb_typeof(variant -> 'price') is distinct from 'number' then
        raise exception 'An item option in your basket is no longer available.' using errcode = 'P0001';
      end if;
      current_price := (variant ->> 'price')::numeric;
      variant_name := variant ->> 'name';
    end if;

    if current_price not between 0 and 99999999.99 or current_price <> round(current_price, 2)
      or current_price <> line.expected_price then
      raise exception 'A price changed. Refresh the storefront and review your basket.' using errcode = 'P0001';
    end if;

    if catalog_item.stock_quantity is not null then
      update public.items set stock_quantity = stock_quantity - line.quantity where id = catalog_item.id;
    end if;

    insert into public.order_lines (order_id, line_number, item_id, item_name, variant_id, variant_name, quantity, unit_price, currency)
    values (saved_order.id, line.position, catalog_item.id, catalog_item.name, line.variant_id, variant_name, line.quantity, current_price, saved_order.currency);
    running_total := running_total + current_price * line.quantity;
  end loop;

  update public.orders set total = running_total where id = saved_order.id;
  return saved_order.id;
end;
$$;

revoke all on function public.submit_store_order(uuid, uuid, jsonb) from public, anon, authenticated;
grant execute on function public.submit_store_order(uuid, uuid, jsonb) to anon, authenticated;

commit;
