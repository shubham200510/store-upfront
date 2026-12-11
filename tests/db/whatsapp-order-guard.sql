-- Run against a disposable, migrated Supabase database with psql -v ON_ERROR_STOP=1.
begin;

do $test$
declare
  store_id uuid := gen_random_uuid();
  other_store_id uuid := gen_random_uuid();
  section_id uuid := gen_random_uuid();
  item_id uuid := gen_random_uuid();
  other_section_id uuid := gen_random_uuid();
  other_item_id uuid := gen_random_uuid();
  request_id uuid := gen_random_uuid();
  order_payload jsonb;
  other_payload jsonb;
  first_order jsonb;
  stale_order_id uuid := gen_random_uuid();
  sent_order_id uuid := gen_random_uuid();
  confirmed_order_id uuid := gen_random_uuid();
  guest_role text;
begin
  if not exists (
    select 1 from cron.job where jobname = 'storeupfront-expire-stale-whatsapp-orders'
      and schedule = '* * * * *' and command = 'select public.expire_stale_orders();'
  ) then
    raise exception 'The order expiry job must be scheduled every minute';
  end if;

  foreach guest_role in array array['anon', 'authenticated'] loop
    if has_function_privilege(guest_role, 'public.create_whatsapp_order(jsonb)', 'execute')
      or has_function_privilege(guest_role, 'checkout_private.create_whatsapp_order(jsonb)', 'execute')
      or has_table_privilege(guest_role, 'public.orders', 'insert')
      or has_table_privilege(guest_role, 'public.customers', 'insert') then
      raise exception 'Guest can write orders or customers directly: %', guest_role;
    end if;
  end loop;

  if not has_function_privilege('service_role', 'public.create_whatsapp_order(jsonb)', 'execute')
    or has_function_privilege('service_role', 'checkout_private.create_whatsapp_order(jsonb)', 'execute') then
    raise exception 'Service role must go through the limited order function';
  end if;

  insert into public.businesses (id, slug, name, category, whatsapp_number)
  values (store_id, store_id::text, 'Test Store', 'cafe', '9999900000'),
    (other_store_id, other_store_id::text, 'Second Test Store', 'cafe', '9999900000');
  insert into public.sections (id, business_id, title)
  values (section_id, store_id, 'Menu'), (other_section_id, other_store_id, 'Menu');
  insert into public.items (id, business_id, section_id, name, price, metadata)
  values (item_id, store_id, section_id, 'Test drink', 100, '{"variants":[{"id":"large","name":"Large","price":175}]}'),
    (other_item_id, other_store_id, other_section_id, 'Test drink', 100, '{}');

  order_payload := jsonb_build_object(
    'business_id', store_id, 'customer_name', 'Test Customer',
    'customer_phone', '9999910000', 'request_id', request_id,
    'items', jsonb_build_array(jsonb_build_object('item_id', item_id, 'variant_id', 'large', 'quantity', 2))
  );

  -- Fixtures fill 59 recent slots. They remain counted after expiration.
  insert into public.orders (business_id, order_number, request_id, status, customer_name, customer_phone)
  select store_id, gen_random_uuid()::text, gen_random_uuid()::text, 'expired', 'Fixture', '+919999900099'
  from generate_series(1, 59);
  insert into public.orders (business_id, order_number, request_id, status, channel, customer_name, customer_phone, created_at)
  values (store_id, gen_random_uuid()::text, gen_random_uuid()::text, 'expired', 'whatsapp', 'Old', '+919999900099', now() - interval '61 minutes'),
    (store_id, gen_random_uuid()::text, gen_random_uuid()::text, 'completed', 'counter', 'Counter', '+919999900099', now());

  set local role service_role;
  first_order := public.create_whatsapp_order(order_payload);
  if first_order->>'order_id' is null or (first_order->>'grand_total')::numeric is distinct from 350 then
    raise exception 'The 60th order must succeed at the stored variant price';
  end if;
  if public.create_whatsapp_order(order_payload) is distinct from first_order then
    raise exception 'Retry must return the same order even at capacity';
  end if;
  begin
    perform public.create_whatsapp_order(order_payload || jsonb_build_object(
      'request_id', gen_random_uuid(), 'customer_phone', '9999910001'
    ));
    raise exception 'The next request must be limited for this store';
  exception when sqlstate 'PT429' then
    null;
  end;

  other_payload := order_payload || jsonb_build_object(
    'business_id', other_store_id, 'request_id', gen_random_uuid(),
    'items', jsonb_build_array(jsonb_build_object('item_id', other_item_id, 'quantity', 1))
  );
  if public.create_whatsapp_order(other_payload)->>'order_id' is null then
    raise exception 'The first store must not consume capacity for another tenant';
  end if;
  reset role;

  if exists (select 1 from public.customers where business_id = store_id and phone = '+919999910001') then
    raise exception 'A capped request must not create a customer';
  end if;

  insert into public.orders (business_id, order_number, request_id, status, customer_name, customer_phone)
  select other_store_id, gen_random_uuid()::text, gen_random_uuid()::text, 'pending_whatsapp', 'Phone Fixture', '+919999910015'
  from generate_series(1, 5);
  set local role service_role;
  begin
    perform public.create_whatsapp_order(other_payload || jsonb_build_object(
      'request_id', gen_random_uuid(), 'customer_phone', '9999910015'
    ));
    raise exception 'The existing five-order phone limit must still apply';
  exception when raise_exception then
    if sqlerrm <> 'too many pending orders from this phone' then raise; end if;
  end;
  reset role;

  insert into public.orders (id, business_id, order_number, request_id, status, customer_name, customer_phone, expires_at)
  select id, other_store_id, gen_random_uuid()::text, gen_random_uuid()::text,
    status::public.order_status, 'Cleanup Fixture', '+919999910010', now() - interval '1 minute'
  from (values (stale_order_id, 'pending_whatsapp'), (sent_order_id, 'sent_to_whatsapp'),
    (confirmed_order_id, 'confirmed')) fixtures(id, status);

  set local role service_role;
  perform public.expire_stale_orders();
  reset role;
  if (select count(*) from public.orders where id in (stale_order_id, sent_order_id) and status = 'expired') <> 2
    or not exists (select 1 from public.orders where id = confirmed_order_id and status = 'confirmed')
    or not exists (select 1 from public.orders where id = (first_order->>'order_id')::uuid and status = 'pending_whatsapp') then
    raise exception 'Cleanup must expire only overdue WhatsApp orders that are awaiting confirmation';
  end if;
end;
$test$;

rollback;
