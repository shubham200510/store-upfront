begin;

-- Retain the existing transaction, item validation and server-calculated variant prices.
create schema checkout_private;
revoke all on schema checkout_private from public, anon, authenticated, service_role;

alter function public.create_whatsapp_order(jsonb) set schema checkout_private;
revoke all on function checkout_private.create_whatsapp_order(jsonb)
  from public, anon, authenticated, service_role;

create function public.create_whatsapp_order(payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_business_id uuid := nullif(payload->>'business_id', '')::uuid;
  v_request_id text := nullif(left(trim(coalesce(payload->>'request_id', '')), 100), '');
begin
  if v_business_id is null or v_request_id is null then
    raise exception 'business_id and request_id are required';
  end if;

  -- Serialize the limit check and write for each storefront. A retry queued behind
  -- its original request sees the committed order without spending another slot.
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('storeupfront:whatsapp_order:' || v_business_id::text, 0)
  );

  if not exists (
    select 1 from public.orders o
    where o.business_id = v_business_id and o.request_id = v_request_id
  ) and exists (
    select 1 from public.orders o
    where o.business_id = v_business_id and o.channel = 'whatsapp'
      and o.created_at > now() - interval '1 hour'
    order by o.created_at desc
    offset 59 limit 1
  ) then
    -- Count requests after expiry or status changes so capacity does not reset early.
    raise sqlstate 'PT429' using message = 'store order limit reached';
  end if;

  return checkout_private.create_whatsapp_order(payload);
end;
$$;

revoke all on function public.create_whatsapp_order(jsonb) from public, anon, authenticated;
-- Retain the existing browser permission during deployment of the verified checkout.
-- Old and new clients now share the transactional store cap. The cutover migration
-- removes browser access once the replacement checkout is live.
grant execute on function public.create_whatsapp_order(jsonb) to anon, authenticated, service_role;

create index orders_live_whatsapp_expiry_idx on public.orders (expires_at)
  where status in ('pending_whatsapp', 'sent_to_whatsapp');

create extension if not exists pg_cron;
select cron.schedule(
  'storeupfront-expire-stale-whatsapp-orders',
  '* * * * *',
  $job$select public.expire_stale_orders();$job$
);

commit;
