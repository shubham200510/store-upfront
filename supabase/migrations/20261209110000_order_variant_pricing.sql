begin;

-- Variant-aware pricing: the server reads the size price from items.metadata.variants.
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
  v_expires_at timestamptz;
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
  v_variant_id text;
  v_variant_name text;
  v_unit_price numeric(10,2);
  v_line_name text;
  v_line_total numeric(10,2);
  v_addon_line_total numeric(10,2);
  v_has_variants boolean;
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
    select 1 from public.businesses b
    where b.id = v_business_id and b.is_active = true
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

  if jsonb_typeof(payload->'items') is distinct from 'array' or jsonb_array_length(payload->'items') = 0 then
    raise exception 'items are required';
  end if;

  if jsonb_array_length(payload->'items') > 50 then
    raise exception 'too many items';
  end if;

  -- Same request sent twice returns the first order instead of creating a duplicate.
  select o.id, o.order_number, o.subtotal, o.addon_total, o.grand_total, o.expires_at
  into v_existing
  from public.orders o
  where o.business_id = v_business_id and o.request_id = v_request_id;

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
    select count(*) from public.orders o
    where o.business_id = v_business_id
      and o.customer_phone = v_customer_phone
      and o.created_at > now() - interval '1 hour'
      and o.status in ('pending_whatsapp', 'sent_to_whatsapp')
  ) >= 5 then
    raise exception 'too many pending orders from this phone';
  end if;

  insert into public.customers (business_id, name, phone, whatsapp_number, address, last_order_at)
  values (v_business_id, v_customer_name, v_customer_phone, v_customer_phone, v_delivery_address, now())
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
    business_id, customer_id, order_number, request_id,
    customer_name, customer_phone, delivery_address, customer_note
  )
  values (
    v_business_id, v_customer_id, v_order_number, v_request_id,
    v_customer_name, v_customer_phone, v_delivery_address, v_customer_note
  )
  returning id into v_order_id;

  for v_line in select * from jsonb_array_elements(payload->'items')
  loop
    v_qty := coalesce((v_line->>'quantity')::integer, 0);
    if v_qty < 1 or v_qty > 99 then
      raise exception 'invalid item quantity';
    end if;

    select i.id, i.name, i.price, i.metadata
    into v_item
    from public.items i
    join public.sections s on s.id = i.section_id and s.business_id = i.business_id
    join public.businesses b on b.id = i.business_id
    where i.id = nullif(v_line->>'item_id', '')::uuid
      and i.business_id = v_business_id
      and i.in_stock = true
      and s.is_active = true
      and b.is_active = true;

    if not found then
      raise exception 'item not available';
    end if;

    -- Size / variant price always comes from the database, never from the browser.
    v_variant_id := nullif(trim(coalesce(v_line->>'variant_id', '')), '');
    v_has_variants := coalesce(
      jsonb_typeof(v_item.metadata->'variants') = 'array'
        and jsonb_array_length(v_item.metadata->'variants') > 0,
      false
    );

    if v_has_variants then
      if v_variant_id is null then
        raise exception 'item not available: size not selected';
      end if;

      v_variant_name := null;
      v_unit_price := null;

      select v->>'name', (v->>'price')::numeric
      into v_variant_name, v_unit_price
      from jsonb_array_elements(v_item.metadata->'variants') v
      where v->>'id' = v_variant_id
      limit 1;

      if v_unit_price is null or v_unit_price < 0 then
        raise exception 'item not available: size not found';
      end if;

      v_line_name := v_item.name || ' (' || coalesce(v_variant_name, v_variant_id) || ')';
    else
      v_unit_price := v_item.price;
      v_line_name := v_item.name;
    end if;

    v_line_total := v_unit_price * v_qty;

    insert into public.order_lines (order_id, item_id, item_name, quantity, unit_price, line_total)
    values (v_order_id, v_item.id, v_line_name, v_qty, v_unit_price, v_line_total)
    returning id into v_order_line_id;

    v_subtotal := v_subtotal + v_line_total;

    -- Add-ons are charged per unit of the item (2 coffees with 1 extra shot = 2 shots).
    if jsonb_typeof(v_line->'addons') = 'array' then
      if jsonb_array_length(v_line->'addons') > 20 then
        raise exception 'too many add-ons';
      end if;

      for v_addon in select * from jsonb_array_elements(v_line->'addons')
      loop
        v_addon_qty := coalesce((v_addon->>'quantity')::integer, 1);

        select a.id, a.name, a.price, a.max_quantity
        into v_addon_row
        from public.item_addons a
        where a.id = nullif(v_addon->>'addon_id', '')::uuid
          and a.item_id = v_item.id
          and a.business_id = v_business_id
          and a.is_active = true;

        if not found then
          raise exception 'item not available: add-on';
        end if;

        if v_addon_qty < 1 or v_addon_qty > v_addon_row.max_quantity then
          raise exception 'invalid add-on quantity';
        end if;

        v_addon_line_total := v_addon_row.price * v_addon_qty * v_qty;

        insert into public.order_line_addons (order_line_id, addon_id, addon_name, quantity, unit_price, total)
        values (v_order_line_id, v_addon_row.id, v_addon_row.name, v_addon_qty, v_addon_row.price, v_addon_line_total);

        v_addon_total := v_addon_total + v_addon_line_total;
      end loop;
    end if;
  end loop;

  v_grand_total := v_subtotal + v_addon_total;

  update public.orders
  set subtotal = v_subtotal,
      addon_total = v_addon_total,
      grand_total = v_grand_total
  where id = v_order_id
  returning expires_at into v_expires_at;

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'subtotal', v_subtotal,
    'addon_total', v_addon_total,
    'grand_total', v_grand_total,
    'expires_at', v_expires_at
  );
end;
$$;

commit;