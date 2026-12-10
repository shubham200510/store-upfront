begin;

-- Realtime WhatsApp ordering system for Store Upfront.
-- Matches current schema: businesses.owner_user_id is the owner link.

do $$
begin
  create type public.order_status as enum (
    'pending_whatsapp',
    'sent_to_whatsapp',
    'confirmed',
    'preparing',
    'ready',
    'completed',
    'cancelled',
    'expired'
  );
exception
  when duplicate_object then null;
end $$;

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  auth_user_id uuid references auth.users(id) on delete set null,
  name text not null,
  phone text not null,
  whatsapp_number text,
  address text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_order_at timestamptz,
  constraint customers_name_len check (char_length(name) between 1 and 100),
  constraint customers_phone_len check (char_length(phone) between 10 and 20),
  constraint customers_address_len check (address is null or char_length(address) <= 500),
  constraint customers_business_phone_unique unique (business_id, phone)
);

create table if not exists public.item_addons (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  item_id uuid not null references public.items(id) on delete cascade,
  name text not null,
  price numeric(10,2) not null default 0,
  is_active boolean not null default true,
  max_quantity integer not null default 1,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint item_addons_name_len check (char_length(name) between 1 and 80),
  constraint item_addons_price_nonnegative check (price >= 0),
  constraint item_addons_max_quantity_positive check (max_quantity between 1 and 20)
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  order_number text not null unique,
  request_id text not null,
  status public.order_status not null default 'pending_whatsapp',
  channel text not null default 'whatsapp',
  customer_name text not null,
  customer_phone text not null,
  delivery_address text,
  customer_note text,
  subtotal numeric(10,2) not null default 0,
  addon_total numeric(10,2) not null default 0,
  grand_total numeric(10,2) not null default 0,
  currency text not null default 'INR',
  whatsapp_opened_at timestamptz,
  confirmed_at timestamptz,
  cancelled_at timestamptz,
  expires_at timestamptz not null default (now() + interval '15 minutes'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint orders_customer_name_len check (char_length(customer_name) between 1 and 100),
  constraint orders_customer_phone_len check (char_length(customer_phone) between 10 and 20),
  constraint orders_delivery_address_len check (delivery_address is null or char_length(delivery_address) <= 500),
  constraint orders_customer_note_len check (customer_note is null or char_length(customer_note) <= 500),
  constraint orders_total_nonnegative check (subtotal >= 0 and addon_total >= 0 and grand_total >= 0),
  constraint orders_request_unique unique (business_id, request_id)
);

create table if not exists public.order_lines (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  item_id uuid references public.items(id) on delete set null,
  item_name text not null,
  quantity integer not null,
  unit_price numeric(10,2) not null,
  line_total numeric(10,2) not null,
  created_at timestamptz not null default now(),
  constraint order_lines_quantity_positive check (quantity between 1 and 99),
  constraint order_lines_price_nonnegative check (unit_price >= 0 and line_total >= 0)
);

create table if not exists public.order_line_addons (
  id uuid primary key default gen_random_uuid(),
  order_line_id uuid not null references public.order_lines(id) on delete cascade,
  addon_id uuid references public.item_addons(id) on delete set null,
  addon_name text not null,
  quantity integer not null,
  unit_price numeric(10,2) not null,
  total numeric(10,2) not null,
  created_at timestamptz not null default now(),
  constraint order_line_addons_quantity_positive check (quantity between 1 and 20),
  constraint order_line_addons_price_nonnegative check (unit_price >= 0 and total >= 0)
);

create index if not exists customers_business_id_idx on public.customers(business_id);
create index if not exists customers_phone_idx on public.customers(phone);

create index if not exists item_addons_business_id_idx on public.item_addons(business_id);
create index if not exists item_addons_item_id_idx on public.item_addons(item_id);
create index if not exists item_addons_sort_idx on public.item_addons(item_id, sort_order);

create index if not exists orders_business_created_idx on public.orders(business_id, created_at desc);
create index if not exists orders_customer_id_idx on public.orders(customer_id);
create index if not exists orders_status_idx on public.orders(status);

create index if not exists order_lines_order_id_idx on public.order_lines(order_id);
create index if not exists order_line_addons_order_line_id_idx on public.order_line_addons(order_line_id);

drop trigger if exists set_customers_updated_at on public.customers;
create trigger set_customers_updated_at
before update on public.customers
for each row execute function public.set_updated_at();

drop trigger if exists set_item_addons_updated_at on public.item_addons;
create trigger set_item_addons_updated_at
before update on public.item_addons
for each row execute function public.set_updated_at();

drop trigger if exists set_orders_updated_at on public.orders;
create trigger set_orders_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

create or replace function public.is_business_owner(target_business_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.businesses b
    where b.id = target_business_id
      and (
        b.owner_user_id = auth.uid()
        or coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'super_admin'
      )
  );
$$;

revoke all on function public.is_business_owner(uuid) from public, anon, authenticated;
grant execute on function public.is_business_owner(uuid) to authenticated;

create or replace function public.normalize_order_phone(p_phone text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when digits ~ '^[0-9]{10}$' then '+91' || digits
    when digits ~ '^91[0-9]{10}$' then '+' || digits
    when digits ~ '^[0-9]{11,15}$' then '+' || digits
    else null
  end
  from (
    select regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g') as digits
  ) phone;
$$;

revoke all on function public.normalize_order_phone(text) from public, anon, authenticated;

create or replace function public.generate_order_number()
returns text
language sql
volatile
set search_path = ''
as $$
  select 'SU-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
$$;

revoke all on function public.generate_order_number() from public, anon, authenticated;

create or replace function public.create_whatsapp_order(payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_business_id uuid;
  v_customer_name text;
  v_customer_phone text;
  v_delivery_address text;
  v_customer_note text;
  v_request_id text;
  v_customer_id uuid;
  v_order_id uuid;
  v_order_number text;
  v_subtotal numeric(10,2) := 0;
  v_addon_total numeric(10,2) := 0;
  v_grand_total numeric(10,2) := 0;
  v_line jsonb;
  v_addon jsonb;
  v_item record;
  v_addon_row record;
  v_qty integer;
  v_addon_qty integer;
  v_order_line_id uuid;
  v_existing record;
begin
  v_business_id := nullif(payload->>'business_id', '')::uuid;
  v_customer_name := left(trim(coalesce(payload->>'customer_name', '')), 100);
  v_customer_phone := public.normalize_order_phone(payload->>'customer_phone');
  v_delivery_address := nullif(left(trim(coalesce(payload->>'delivery_address', '')), 500), '');
  v_customer_note := nullif(left(trim(coalesce(payload->>'customer_note', '')), 500), '');
  v_request_id := nullif(left(trim(coalesce(payload->>'request_id', '')), 100), '');

  if v_business_id is null then
    raise exception 'business_id is required';
  end if;

  if not exists (
    select 1
    from public.businesses b
    where b.id = v_business_id
      and b.is_active = true
  ) then
    raise exception 'storefront is not active';
  end if;

  if char_length(v_customer_name) < 1 then
    raise exception 'customer_name is required';
  end if;

  if v_customer_phone is null then
    raise exception 'valid customer_phone is required';
  end if;

  if v_request_id is null then
    raise exception 'request_id is required';
  end if;

  if jsonb_typeof(payload->'items') <> 'array' or jsonb_array_length(payload->'items') = 0 then
    raise exception 'items are required';
  end if;

  if jsonb_array_length(payload->'items') > 50 then
    raise exception 'too many items';
  end if;

  select
    o.id,
    o.order_number,
    o.subtotal,
    o.addon_total,
    o.grand_total,
    o.expires_at
  into v_existing
  from public.orders o
  where o.business_id = v_business_id
    and o.request_id = v_request_id;

  if found then
    return jsonb_build_object(
      'order_id', v_existing.id,
      'order_number', v_existing.order_number,
      'subtotal', v_existing.subtotal,
      'addon_total', v_existing.addon_total,
      'grand_total', v_existing.grand_total,
      'expires_at', v_existing.expires_at
    );
  end if;

  if (
    select count(*)
    from public.orders o
    where o.business_id = v_business_id
      and o.customer_phone = v_customer_phone
      and o.created_at > now() - interval '1 hour'
      and o.status in ('pending_whatsapp', 'sent_to_whatsapp')
  ) >= 5 then
    raise exception 'too many pending orders from this phone';
  end if;

  insert into public.customers (
    business_id,
    name,
    phone,
    whatsapp_number,
    address,
    last_order_at
  )
  values (
    v_business_id,
    v_customer_name,
    v_customer_phone,
    v_customer_phone,
    v_delivery_address,
    now()
  )
  on conflict (business_id, phone)
  do update set
    name = excluded.name,
    whatsapp_number = excluded.whatsapp_number,
    address = coalesce(excluded.address, public.customers.address),
    last_order_at = now(),
    updated_at = now()
  returning id into v_customer_id;

  v_order_number := public.generate_order_number();

  insert into public.orders (
    business_id,
    customer_id,
    order_number,
    request_id,
    customer_name,
    customer_phone,
    delivery_address,
    customer_note
  )
  values (
    v_business_id,
    v_customer_id,
    v_order_number,
    v_request_id,
    v_customer_name,
    v_customer_phone,
    v_delivery_address,
    v_customer_note
  )
  returning id into v_order_id;

  for v_line in
    select * from jsonb_array_elements(payload->'items')
  loop
    v_qty := coalesce((v_line->>'quantity')::integer, 0);

    if v_qty < 1 or v_qty > 99 then
      raise exception 'invalid item quantity';
    end if;

    select
      i.id,
      i.name,
      i.price,
      i.business_id,
      i.in_stock
    into v_item
    from public.items i
    join public.sections s
      on s.id = i.section_id
      and s.business_id = i.business_id
    join public.businesses b
      on b.id = i.business_id
    where i.id = (v_line->>'item_id')::uuid
      and i.business_id = v_business_id
      and i.in_stock = true
      and s.is_active = true
      and b.is_active = true;

    if not found then
      raise exception 'item not available';
    end if;

    insert into public.order_lines (
      order_id,
      item_id,
      item_name,
      quantity,
      unit_price,
      line_total
    )
    values (
      v_order_id,
      v_item.id,
      v_item.name,
      v_qty,
      v_item.price,
      v_item.price * v_qty
    )
    returning id into v_order_line_id;

    v_subtotal := v_subtotal + (v_item.price * v_qty);

    if jsonb_typeof(v_line->'addons') = 'array' then
      for v_addon in
        select * from jsonb_array_elements(v_line->'addons')
      loop
        v_addon_qty := coalesce((v_addon->>'quantity')::integer, 1);

        select
          ia.id,
          ia.name,
          ia.price,
          ia.max_quantity,
          ia.is_active
        into v_addon_row
        from public.item_addons ia
        where ia.id = (v_addon->>'addon_id')::uuid
          and ia.item_id = v_item.id
          and ia.business_id = v_business_id;

        if not found then
          raise exception 'addon not found';
        end if;

        if v_addon_row.is_active is false then
          raise exception 'addon inactive';
        end if;

        if v_addon_qty < 1 or v_addon_qty > v_addon_row.max_quantity then
          raise exception 'invalid addon quantity';
        end if;

        insert into public.order_line_addons (
          order_line_id,
          addon_id,
          addon_name,
          quantity,
          unit_price,
          total
        )
        values (
          v_order_line_id,
          v_addon_row.id,
          v_addon_row.name,
          v_addon_qty,
          v_addon_row.price,
          v_addon_row.price * v_addon_qty
        );

        v_addon_total := v_addon_total + (v_addon_row.price * v_addon_qty);
      end loop;
    end if;
  end loop;

  v_grand_total := v_subtotal + v_addon_total;

  update public.orders
  set
    subtotal = v_subtotal,
    addon_total = v_addon_total,
    grand_total = v_grand_total
  where id = v_order_id;

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'subtotal', v_subtotal,
    'addon_total', v_addon_total,
    'grand_total', v_grand_total,
    'expires_at', (
      select o.expires_at
      from public.orders o
      where o.id = v_order_id
    )
  );
end;
$$;

create or replace function public.mark_order_whatsapp_opened(target_order_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.orders
  set
    status = case
      when status = 'pending_whatsapp' then 'sent_to_whatsapp'::public.order_status
      else status
    end,
    whatsapp_opened_at = coalesce(whatsapp_opened_at, now())
  where id = target_order_id;
end;
$$;

create or replace function public.update_order_status(
  target_order_id uuid,
  target_status public.order_status
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_business_id uuid;
begin
  select o.business_id
  into v_business_id
  from public.orders o
  where o.id = target_order_id;

  if v_business_id is null then
    raise exception 'order not found';
  end if;

  if not public.is_business_owner(v_business_id) then
    raise exception 'not allowed';
  end if;

  update public.orders
  set
    status = target_status,
    confirmed_at = case
      when target_status = 'confirmed' then now()
      else confirmed_at
    end,
    cancelled_at = case
      when target_status in ('cancelled', 'expired') then now()
      else cancelled_at
    end
  where id = target_order_id;
end;
$$;

create or replace function public.expire_stale_orders()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  update public.orders
  set status = 'expired'::public.order_status
  where status in ('pending_whatsapp', 'sent_to_whatsapp')
    and expires_at < now();

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

alter table public.customers enable row level security;
alter table public.item_addons enable row level security;
alter table public.orders enable row level security;
alter table public.order_lines enable row level security;
alter table public.order_line_addons enable row level security;

revoke all on table public.customers from public, anon, authenticated;
revoke all on table public.orders from public, anon, authenticated;
revoke all on table public.order_lines from public, anon, authenticated;
revoke all on table public.order_line_addons from public, anon, authenticated;
revoke all on table public.item_addons from public, anon, authenticated;

grant select on table public.item_addons to anon, authenticated;
grant select, insert, update, delete on table public.item_addons to authenticated;

grant select on table public.customers to authenticated;
grant select on table public.orders to authenticated;
grant select on table public.order_lines to authenticated;
grant select on table public.order_line_addons to authenticated;

drop policy if exists "Public reads active item addons" on public.item_addons;
create policy "Public reads active item addons"
on public.item_addons
for select
to anon, authenticated
using (
  is_active = true
  and exists (
    select 1
    from public.items i
    join public.sections s
      on s.id = i.section_id
      and s.business_id = i.business_id
    join public.businesses b
      on b.id = i.business_id
    where i.id = item_addons.item_id
      and i.business_id = item_addons.business_id
      and i.in_stock = true
      and s.is_active = true
      and b.is_active = true
  )
);

drop policy if exists "Owners manage item addons" on public.item_addons;
create policy "Owners manage item addons"
on public.item_addons
for all
to authenticated
using (public.is_business_owner(business_id))
with check (public.is_business_owner(business_id));

drop policy if exists "Owners read customers" on public.customers;
create policy "Owners read customers"
on public.customers
for select
to authenticated
using (public.is_business_owner(business_id));

drop policy if exists "Owners read orders" on public.orders;
create policy "Owners read orders"
on public.orders
for select
to authenticated
using (public.is_business_owner(business_id));

drop policy if exists "Owners read order lines" on public.order_lines;
create policy "Owners read order lines"
on public.order_lines
for select
to authenticated
using (
  exists (
    select 1
    from public.orders o
    where o.id = order_lines.order_id
      and public.is_business_owner(o.business_id)
  )
);

drop policy if exists "Owners read order line addons" on public.order_line_addons;
create policy "Owners read order line addons"
on public.order_line_addons
for select
to authenticated
using (
  exists (
    select 1
    from public.order_lines ol
    join public.orders o on o.id = ol.order_id
    where ol.id = order_line_addons.order_line_id
      and public.is_business_owner(o.business_id)
  )
);

revoke all on function public.create_whatsapp_order(jsonb) from public, anon, authenticated;
grant execute on function public.create_whatsapp_order(jsonb) to anon, authenticated;

revoke all on function public.mark_order_whatsapp_opened(uuid) from public, anon, authenticated;
grant execute on function public.mark_order_whatsapp_opened(uuid) to anon, authenticated;

revoke all on function public.update_order_status(uuid, public.order_status) from public, anon, authenticated;
grant execute on function public.update_order_status(uuid, public.order_status) to authenticated;

revoke all on function public.expire_stale_orders() from public, anon, authenticated;
grant execute on function public.expire_stale_orders() to service_role;

do $realtime$
declare
  table_name text;
begin
  if not exists (
    select 1
    from pg_publication
    where pubname = 'supabase_realtime'
  ) then
    return;
  end if;

  foreach table_name in array array[
    'items',
    'sections',
    'gallery_offers',
    'item_addons',
    'orders',
    'order_lines',
    'order_line_addons'
  ]
  loop
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = table_name
    ) then
      execute format('alter publication supabase_realtime add table public.%I', table_name);
    end if;
  end loop;
end
$realtime$;

commit;