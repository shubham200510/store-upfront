begin;
-- Registration is by a trusted operator after merchant verification. No client writes.
create table public.gateway_accounts(
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses on delete cascade,
  mode text not null check(mode in ('sandbox','production')),
  app_id text not null unique check(length(trim(app_id))>0),
  vault_secret_id uuid not null unique,
  enabled boolean not null default false,
  unique (business_id,id)
);
create unique index gateway_active_shop on public.gateway_accounts(business_id) where enabled;
create table public.shop_tables(
  business_id uuid references public.businesses on delete cascade,
  seat int check(seat between 1 and 999),
  token uuid not null unique default gen_random_uuid(),
  primary key(business_id,seat)
);
alter table public.shop_tables enable row level security;
alter table public.gateway_accounts enable row level security;
revoke all on public.gateway_accounts,public.shop_tables from public,anon,authenticated;
alter table public.storefront_versions add column instant_upi boolean not null default false,
  add column auto_accept boolean not null default false;
alter table public.orders alter column customer_phone drop not null,
  add column gateway_id uuid, add column gateway_payment text,
  add column table_number int, add column checkout_digest text,
  add constraint order_gateway_shop foreign key (business_id,gateway_id)
    references public.gateway_accounts(business_id,id),
  add constraint guest_table_only check(customer_phone is not null or (table_number is not null and customer_id is null));
create unique index gateway_transaction_once on public.orders(gateway_payment) where gateway_payment is not null;
create index recent_table_orders on public.orders(business_id,table_number,created_at desc) where table_number is not null;

create function public.sync_gateway() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op='UPDATE' and (old.business_id,old.id,old.app_id,old.mode,old.vault_secret_id)
    is distinct from (new.business_id,new.id,new.app_id,new.mode,new.vault_secret_id)
 then raise exception 'Disable this account and onboard a new account'; end if;
 update public.storefront_versions set revision=gen_random_uuid(),instant_upi=exists(
   select from public.gateway_accounts g where g.business_id=coalesce(new.business_id,old.business_id) and g.enabled
 ) where business_id=coalesce(new.business_id,old.business_id);
 return null;
end $$;
revoke all on function public.sync_gateway() from public,anon,authenticated;
create trigger gateway_visibility after insert or update or delete on public.gateway_accounts
  for each row execute function public.sync_gateway();

create function public.configure_quick_orders(p_shop uuid,p_enable boolean) returns void
language plpgsql security definer set search_path='' as $$
begin
 if not public.is_business_owner(p_shop) then raise insufficient_privilege; end if;
 update public.storefront_versions set auto_accept=p_enable,revision=gen_random_uuid() where business_id=p_shop;
end $$;
create function public.table_code(p_shop uuid,p_seat int,p_reset boolean default false) returns uuid
language plpgsql security definer set search_path='' as $$
declare code uuid;
begin
 if not public.is_business_owner(p_shop) or not exists(select from public.businesses where id=p_shop and category='cafe')
 then raise insufficient_privilege; end if;
 insert into public.shop_tables as t(business_id,seat) values(p_shop,p_seat)
 on conflict (business_id,seat) do update set token=case when p_reset then excluded.token else t.token end
 returning token into code;
 return code;
end $$;
revoke all on function public.configure_quick_orders(uuid,boolean),public.table_code(uuid,int,boolean) from public,anon;
grant execute on function public.configure_quick_orders(uuid,boolean),public.table_code(uuid,int,boolean) to authenticated;

-- Retain one authoritative pricing routine for tables, variants and ordinary carts.
create function public.price_checkout(payload jsonb, verified_seat int)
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

  if v_customer_phone is null and verified_seat is null then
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

  if v_customer_phone is not null then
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

  end if;
  v_order_number := public.generate_order_number();

  insert into public.orders (
    business_id, customer_id, order_number, request_id,
    customer_name, customer_phone, delivery_address, customer_note, table_number
  )
  values (
    v_business_id, v_customer_id, v_order_number, v_request_id,
    v_customer_name, v_customer_phone, v_delivery_address, v_customer_note, verified_seat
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

revoke all on function public.price_checkout(jsonb,int) from public,anon,authenticated;
create or replace function public.create_whatsapp_order(payload jsonb) returns jsonb
language sql security definer set search_path='' as $$ select public.price_checkout(payload,null) $$;

create or replace function public.place_store_order(payload jsonb, method text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare b public.businesses; o public.orders; result jsonb; k text:=payload->>'request_id';
  g uuid; seat int; instant boolean; fingerprint text;
begin
 if k is distinct from trim(k) or method is null or method not in ('later','upi') or k is null
    or length(k) not between 1 and 100 then raise exception 'Invalid checkout'; end if;
 select * into strict b from public.businesses where id=(payload->>'business_id')::uuid and is_active;
 perform pg_advisory_xact_lock(hashtextextended(b.id::text||k,0));
 fingerprint:=encode(sha256(convert_to(payload::text||method,'UTF8')),'hex');
 select * into o from public.orders where business_id=b.id and request_id=k;
 if found then
   if o.status in ('cancelled','expired') or o.checkout_digest is distinct from fingerprint then
     raise exception 'Checkout already used';
   end if;
 else
   select auto_accept into instant from public.storefront_versions where business_id=b.id;
   if payload->>'table_token' is not null then
     select t.seat into seat from public.shop_tables t where t.business_id=b.id and b.category='cafe'
       and t.token=(payload->>'table_token')::uuid and t.seat=(payload->>'table_number')::int for update;
     if seat is null then raise exception 'Rescan table QR'; end if;
     if (select count(*) from public.orders where business_id=b.id and table_number=seat
          and created_at>now()-interval '5 minutes')>=8 then raise exception 'Table order limit'; end if;
     payload:=payload||jsonb_build_object('delivery_address','Table '||seat,
       'customer_name',coalesce(nullif(trim(payload->>'customer_name'),''),'Table '||seat));
     if method='upi' or not instant then
       if public.normalize_order_phone(payload->>'customer_phone') is null then raise exception 'Phone required'; end if;
     end if;
   end if;
   if method='upi' then
     select id into g from public.gateway_accounts where business_id=b.id and enabled for share;
     if g is null and (b.upi_vpa is null or b.upi_mcc is null or payload->>'require_gateway'='true')
       then raise exception 'UPI unavailable'; end if;
     if g is not null and (k !~ '^[0-9a-f-]{36}$' or public.normalize_order_phone(payload->>'customer_phone') !~ '^\+91[0-9]{10}$')
       then raise exception 'Indian phone required'; end if;
   end if;
   result:=public.price_checkout(payload,seat);
   update public.orders set payment_method=method,gateway_id=g,checkout_digest=fingerprint,
     payee_vpa=case when method='upi' and g is null then b.upi_vpa end,
     payee_name=case when method='upi' and g is null then b.name end,
     payee_mcc=case when method='upi' and g is null then b.upi_mcc end,
     channel='storefront',expires_at=case when g is null then 'infinity'::timestamptz else now()+interval '20 minutes' end,
     status=case when method='later' and instant then 'confirmed'::public.order_status else status end,
     confirmed_at=case when method='later' and instant then now() end
   where id=(result->>'order_id')::uuid and business_id=b.id returning * into o;
   if method='upi' and (o.grand_total<=0 or (g is not null and o.grand_total<1)) then raise exception 'UPI unavailable'; end if;
   if payload ? 'expected_paise' and (payload->>'expected_paise')::bigint is distinct from (o.grand_total*100)::bigint
     then raise exception 'Cart price changed'; end if;
 end if;
 return jsonb_build_object('order_id',o.id,'order_number',o.order_number,'subtotal',o.subtotal,'addon_total',o.addon_total,
 'grand_total',o.grand_total,'expires_at',o.expires_at,'received_at',o.received_at,'payee_vpa',o.payee_vpa,
 'payee_name',o.payee_name,'payee_mcc',o.payee_mcc,'gateway',o.gateway_id is not null,'status',o.status);
end $$;

-- Customer possession of a high-entropy checkout key only allows the status of that order.
create function public.checkout_progress(p_shop uuid,p_order uuid,p_key text) returns jsonb
language sql stable security definer set search_path='' as $$
 select jsonb_build_object('status',case when o.gateway_id is not null and received_at is null
     and expires_at<=now() and status in ('pending_whatsapp','sent_to_whatsapp') then 'expired' else status::text end,
   'paid',received_at is not null,'number',order_number,'total',grand_total,'gateway',gateway_id is not null)
 from public.orders o where business_id=p_shop and id=p_order and request_id=p_key
   and p_key ~ '^[0-9a-f-]{36}$' and channel='storefront' and created_at>now()-interval '24 hours';
$$;
revoke all on function public.checkout_progress(uuid,uuid,text) from public;
grant execute on function public.checkout_progress(uuid,uuid,text) to anon,authenticated;

create function public.guard_gateway_order() returns trigger language plpgsql set search_path='' as $$
begin
 if old.gateway_id is not null and (
   (new.received_at is not null and (new.gateway_payment is null or new.received_by is not null))
   or (new.received_at is null and new.status in ('confirmed','preparing','ready','completed'))
   or (old.status in ('expired','cancelled') and old.status<>new.status)
 ) then raise exception 'Payment verification required'; end if;
 return new;
end $$;
revoke all on function public.guard_gateway_order() from public,anon,authenticated;
create trigger verify_before_fulfillment before update on public.orders
 for each row execute function public.guard_gateway_order();

-- Only the payment function can resolve this credential. The browser cannot choose the payee.
create function public.gateway_context(p_order uuid,p_key text,p_webhook boolean) returns jsonb
language plpgsql security definer set search_path='' as $$
declare o public.orders; g public.gateway_accounts; secret text; slug text;
begin
 select * into o from public.orders where id=p_order and gateway_id is not null and
   (p_webhook is true or (request_id=p_key and created_at>now()-interval '24 hours'));
 if not found then return null; end if;
 select * into strict g from public.gateway_accounts where id=o.gateway_id and business_id=o.business_id;
 select b.slug into slug from public.businesses b where b.id=o.business_id and b.is_active;
 select decrypted_secret into strict secret from vault.decrypted_secrets where id=g.vault_secret_id;
 return jsonb_build_object('shop',o.business_id,'account',g.id,'mode',g.mode,'app',g.app_id,'secret',secret,
   'amount',(o.grand_total*100)::bigint,'phone',right(o.customer_phone,10),'slug',slug,
   'expires',o.expires_at,'paid',o.received_at is not null,
   'active',g.enabled and slug is not null and o.status in ('pending_whatsapp','sent_to_whatsapp')
      and o.received_at is null and o.expires_at>now()+interval '1 minute');
end $$;

create function public.capture_checkout(p_shop uuid,p_account uuid,p_order uuid,p_paise bigint,p_payment text)
returns void language plpgsql security definer set search_path='' as $$
declare o public.orders;
begin
 select * into strict o from public.orders where id=p_order and business_id=p_shop and gateway_id=p_account
   and currency='INR' and grand_total*100=p_paise and payment_method='upi' for update;
 if p_payment is null or p_payment !~ '^[0-9]{1,40}$' then raise exception 'Invalid payment'; end if;
 if o.received_at is not null then
   if o.gateway_payment=p_payment then return; end if;
   raise exception 'Different payment already recorded';
 end if;
 update public.orders set gateway_payment=p_payment,bank_reference='CF-'||p_payment,received_at=now(),
   status=case when status in ('pending_whatsapp','sent_to_whatsapp') and expires_at>now() then 'confirmed'::public.order_status
     when status in ('pending_whatsapp','sent_to_whatsapp') then 'expired'::public.order_status else status end,
   confirmed_at=case when status in ('pending_whatsapp','sent_to_whatsapp') and expires_at>now() then now() else confirmed_at end
 where id=o.id;
end $$;
revoke all on function public.gateway_context(uuid,text,boolean),public.capture_checkout(uuid,uuid,uuid,bigint,text)
 from public,anon,authenticated;
grant execute on function public.gateway_context(uuid,text,boolean),public.capture_checkout(uuid,uuid,uuid,bigint,text) to service_role;

create or replace function public.read_storefront(p_slug text,p_revision uuid default null)
returns jsonb language sql stable security invoker set search_path='' as $$
  select case when v.revision=p_revision then jsonb_build_object('unchanged',true)
  else jsonb_build_object(
    'revision',v.revision,'layout',v.layout,
    'business',jsonb_build_object('instant_upi',v.instant_upi,'auto_accept',v.auto_accept,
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
create or replace function public.owner_day(p_shop uuid) returns jsonb language sql stable security invoker set search_path='' as $$
 with day as (select date_trunc('day',now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata' as start)
 select jsonb_build_object('orderValue',(select coalesce(sum(grand_total),0) from public.orders,day where business_id=p_shop
 and (gateway_id is null or received_at is not null) and created_at>=start and status not in ('expired','cancelled')),
 'openOrders',(select count(*) from public.orders where business_id=p_shop and (gateway_id is null or received_at is not null) and status not in ('expired','cancelled','completed')),
 'received',(select coalesce(sum(grand_total),0) from public.orders,day where business_id=p_shop and received_at>=start),
 'scans',(select count(*) from public.analytics_events,day where business_id=p_shop and created_at>=start and event_type in ('qr_menu_scan','qr_review_scan')),
 'contacts',(select count(*) from public.analytics_events,day where business_id=p_shop and created_at>=start and event_type in ('maps_click','call_click')))
 where public.is_business_owner(p_shop);
$$;
revoke all on function public.owner_day(uuid) from public,anon;
grant execute on function public.owner_day(uuid) to authenticated;

-- Unfinished payment sessions never enter the kitchen queue.
create index gateway_expiry_idx on public.orders(expires_at)
  where gateway_id is not null and received_at is null and status in ('pending_whatsapp','sent_to_whatsapp');
create function public.expire_upi_sessions() returns void
language sql security definer set search_path='' as $$
 update public.orders set status='expired' where gateway_id is not null and received_at is null
   and status in ('pending_whatsapp','sent_to_whatsapp') and expires_at<=now();
$$;
revoke all on function public.expire_upi_sessions() from public,anon,authenticated;
grant execute on function public.expire_upi_sessions() to service_role;
do $$ begin
 if exists(select 1 from pg_extension where extname='pg_cron') then
    perform cron.schedule('su-expire-upi','*/5 * * * *','select public.expire_upi_sessions()');
 end if;
end $$;
create function public.checkout_receipt(p_shop uuid,p_order uuid,p_key text)
returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('shop',b.name,'number',o.order_number,'date',o.created_at,
    'customer',o.customer_name,'status',case when o.status='pending_whatsapp' and o.channel='storefront' then 'new' else o.status::text end,
    'payment_method',o.payment_method,'received_at',o.received_at,'bank_reference',o.bank_reference,'subtotal',o.subtotal,'addons',o.addon_total,'total',o.grand_total,
    'lines',coalesce((select jsonb_agg(jsonb_build_object('name',l.item_name,'qty',l.quantity,'price',l.unit_price,'total',l.line_total,
      'extras',coalesce((select jsonb_agg(jsonb_build_object('name',a.addon_name,'qty',a.quantity*l.quantity,'total',a.total)
        order by a.created_at,a.id) from public.order_line_addons a where a.order_line_id=l.id),'[]'))
      order by l.created_at,l.id) from public.order_lines l where l.order_id=o.id),'[]'))
  from public.orders o join public.businesses b on b.id=o.business_id
  where o.id=p_order and o.business_id=p_shop and o.gateway_payment is not null and o.received_at is not null
    and o.request_id=p_key and p_key ~ '^[0-9a-f-]{36}$' and o.created_at>now()-interval '24 hours';
$$;
revoke all on function public.checkout_receipt(uuid,uuid,text) from public;
grant execute on function public.checkout_receipt(uuid,uuid,text) to anon,authenticated;
commit;
