begin;
alter table public.businesses
  add column upi_vpa text check (upi_vpa ~ '^[A-Za-z0-9._-]{2,128}@[A-Za-z0-9]{2,64}$'),
  add column upi_mcc text check (upi_mcc ~ '^[0-9]{4}$'),
  add column accepting_orders boolean not null default true;
alter table public.orders
  add column payment_method text not null default 'later' check(payment_method in ('later','upi')),
  add column payee_vpa text, add column payee_name text, add column payee_mcc text,
  add column received_at timestamptz, add column bank_reference text, add column received_by uuid;
create unique index orders_bank_ref on public.orders(business_id,bank_reference) where bank_reference is not null;
create function public.check_shop_accepting() returns trigger language plpgsql set search_path='' as $$
begin
 if not exists(select 1 from public.businesses where id=new.business_id and is_active and accepting_orders)
 then raise exception 'Shop is currently paused'; end if; return new;
end $$;
create trigger check_shop_accepting before insert on public.orders for each row execute function public.check_shop_accepting();

create function public.place_store_order(payload jsonb, method text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare b public.businesses; o public.orders; result jsonb; k text:=payload->>'request_id';
begin
 if k is distinct from trim(k) or method is null or method not in ('later','upi') or k is null or length(k) not between 1 and 100 then raise exception 'Invalid checkout'; end if;
 select * into strict b from public.businesses where id=(payload->>'business_id')::uuid and is_active;
 perform pg_advisory_xact_lock(hashtextextended(b.id::text||k,0));
 select * into o from public.orders where business_id=b.id and request_id=k;
 if found then
   if o.status in ('cancelled','expired') then raise exception 'Checkout already used'; end if;
 else
   if method='upi' and (b.upi_vpa is null or b.upi_mcc is null) then raise exception 'UPI unavailable'; end if;
   result:=public.create_whatsapp_order(payload);
   update public.orders set payment_method=method, payee_vpa=case when method='upi' then b.upi_vpa end,
     payee_name=case when method='upi' then b.name end,payee_mcc=case when method='upi' then b.upi_mcc end,
     channel='storefront',expires_at='infinity'::timestamptz
   where id=(result->>'order_id')::uuid returning * into o;
   if method='upi' and o.grand_total<=0 then raise exception 'UPI requires a positive amount'; end if;
 end if;
 return jsonb_build_object('order_id',o.id,'order_number',o.order_number,'subtotal',o.subtotal,'addon_total',o.addon_total,
 'grand_total',o.grand_total,'expires_at',o.expires_at,'received_at',o.received_at,'payee_vpa',o.payee_vpa,'payee_name',o.payee_name,'payee_mcc',o.payee_mcc);
end $$;
revoke all on function public.place_store_order(jsonb,text) from public;
grant execute on function public.place_store_order(jsonb,text) to anon,authenticated;

create function public.confirm_bank_receipt(p_shop uuid,p_order uuid,p_reference text) returns void
language plpgsql security definer set search_path='' as $$
begin
 if not public.is_business_owner(p_shop) then raise exception 'Shop access required' using errcode='42501'; end if;
 if p_reference is null or p_reference !~ '^[0-9]{12}$' then raise exception 'Enter the 12-digit bank reference'; end if;
 update public.orders set received_at=now(),bank_reference=p_reference,received_by=auth.uid()
 where business_id=p_shop and id=p_order and payment_method='upi' and received_at is null;
 if not found and not exists(select 1 from public.orders where id=p_order and business_id=p_shop and bank_reference=p_reference)
 then raise exception 'Payment cannot be recorded'; end if;
end $$;
revoke all on function public.confirm_bank_receipt(uuid,uuid,text) from public,anon;
grant execute on function public.confirm_bank_receipt(uuid,uuid,text) to authenticated;

create function public.owner_day(p_shop uuid) returns jsonb language sql stable security invoker set search_path='' as $$
 with day as (select date_trunc('day',now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata' as start)
 select jsonb_build_object('orderValue',(select coalesce(sum(grand_total),0) from public.orders,day where business_id=p_shop
 and created_at>=start and status not in ('expired','cancelled')),
 'openOrders',(select count(*) from public.orders where business_id=p_shop and status not in ('expired','cancelled','completed')),
 'received',(select coalesce(sum(grand_total),0) from public.orders,day where business_id=p_shop and received_at>=start),
 'scans',(select count(*) from public.analytics_events,day where business_id=p_shop and created_at>=start and event_type in ('qr_menu_scan','qr_review_scan')),
 'contacts',(select count(*) from public.analytics_events,day where business_id=p_shop and created_at>=start and event_type in ('maps_click','call_click')))
 where public.is_business_owner(p_shop);
$$;
revoke all on function public.owner_day(uuid) from public,anon;
grant execute on function public.owner_day(uuid) to authenticated;

create table public.platform_plans(name text primary key, monthly int not null check(monthly>0), annual int not null check(annual>0),
 standees int not null check(standees between 0 and 50));
insert into public.platform_plans values ('Starter',299,2499,1),('Growth',599,4999,2),('Pro',1199,9999,5);
create table public.shop_operations(business_id uuid primary key references public.businesses on delete cascade,
 plan text references public.platform_plans, renewal date, setup text not null default 'Pending' check(setup in ('Pending','In progress','Ready')),
 dispatch text not null default 'Not ordered' check(dispatch in ('Not ordered','Design','Print ready','Shipped','Delivered')));
create table public.subscription_collections(id uuid primary key default gen_random_uuid(),business_id uuid not null references public.businesses,
 amount numeric(10,2) not null check(amount>0 and amount<10000000),reference text unique not null check(length(trim(reference)) between 4 and 80),
 recorded_at timestamptz not null default now());
create table public.published_plans(like public.platform_plans including all);
create table public.platform_preferences(id boolean primary key default true check(id),yearly_default boolean not null default true,
 show_demos boolean not null default true,support_email text check(length(support_email)<=160 and support_email ~ '^[^ @]+@[^ @]+[.][^ @]+$'));
insert into public.platform_preferences(id) values(true);
do $$ declare t text; begin
 foreach t in array array['platform_plans','published_plans','shop_operations','subscription_collections','platform_preferences'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from public,anon,authenticated',t);
 execute format('grant select,insert,update on public.%I to authenticated',t);
 execute format('create policy agency on public.%I for all to authenticated using ((auth.jwt()->''app_metadata''->>''role'')=''super_admin'') with check ((auth.jwt()->''app_metadata''->>''role'')=''super_admin'')',t);
 end loop;
end $$;
revoke update on public.subscription_collections from authenticated;
grant select on public.published_plans,public.platform_preferences to anon;
create policy public_prices on public.published_plans for select to anon,authenticated using(true);
create policy public_preferences on public.platform_preferences for select to anon,authenticated using(true);
create function public.publish_plan_prices() returns void language plpgsql security invoker set search_path='' as $$
begin
 if (auth.jwt()->'app_metadata'->>'role') is distinct from 'super_admin' then raise exception 'Agency required' using errcode='42501'; end if;
 insert into public.published_plans select * from public.platform_plans on conflict(name) do update
 set monthly=excluded.monthly,annual=excluded.annual,standees=excluded.standees;
end $$;
revoke all on function public.publish_plan_prices() from public,anon;
grant execute on function public.publish_plan_prices() to authenticated;
create or replace function public.order_receipt(p_shop uuid,p_order uuid)
returns jsonb language sql stable security invoker set search_path='' as $$
  select jsonb_build_object('shop',b.name,'number',o.order_number,'date',o.created_at,
    'customer',o.customer_name,'status',case when o.status='pending_whatsapp' and o.channel='storefront' then 'new' else o.status::text end,
    'payment_method',o.payment_method,'received_at',o.received_at,'bank_reference',o.bank_reference,'subtotal',o.subtotal,'addons',o.addon_total,'total',o.grand_total,
    'lines',coalesce((select jsonb_agg(jsonb_build_object('name',l.item_name,'qty',l.quantity,'price',l.unit_price,'total',l.line_total,
      'extras',coalesce((select jsonb_agg(jsonb_build_object('name',a.addon_name,'qty',a.quantity*l.quantity,'total',a.total)
        order by a.created_at,a.id) from public.order_line_addons a where a.order_line_id=l.id),'[]'))
      order by l.created_at,l.id) from public.order_lines l where l.order_id=o.id),'[]'))
  from public.orders o join public.businesses b on b.id=o.business_id
  where o.id=p_order and o.business_id=p_shop and public.is_business_owner(p_shop);
$$;
create index subscription_collections_date_idx on public.subscription_collections(recorded_at desc,id);
create index orders_shop_received_idx on public.orders(business_id,received_at) where received_at is not null;
create index customers_shop_last_order_idx on public.customers(business_id,last_order_at desc,id);
create function public.annual_subscription_collections() returns numeric language sql stable security invoker set search_path='' as $$
 select coalesce(sum(amount),0) from public.subscription_collections
 where recorded_at >= (date_trunc('year',now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata')
 and business_id not between '10000000-0000-4000-8000-000000000001'::uuid and '10000000-0000-4000-8000-000000000015'::uuid;
$$;
revoke all on function public.annual_subscription_collections() from public,anon;
grant execute on function public.annual_subscription_collections() to authenticated;
create table public.website_enquiries (
 id uuid primary key default gen_random_uuid(), phone text not null, category text not null,
 created_at timestamptz not null default now(), contacted boolean not null default false,
 enquiry_day date not null default ((now() at time zone 'Asia/Kolkata')::date), unique(phone,enquiry_day)
);
create index website_enquiries_recent_idx on public.website_enquiries(created_at desc);
alter table public.website_enquiries enable row level security;
revoke all on public.website_enquiries from public,anon,authenticated;
grant select,update(contacted) on public.website_enquiries to authenticated;
create policy agency_enquiries on public.website_enquiries to authenticated
 using ((auth.jwt()->'app_metadata'->>'role')='super_admin') with check ((auth.jwt()->'app_metadata'->>'role')='super_admin');
create function public.request_callback(p_phone text,p_category text) returns void language plpgsql security definer set search_path='' as $$
begin
 if p_phone is null or p_phone !~ '^[6-9][0-9]{9}$' or p_category is null or length(trim(p_category)) not between 2 and 45 then
 raise exception 'Check mobile number and business category'; end if;
 perform pg_advisory_xact_lock(81352625);
 if (select count(*) from public.website_enquiries where created_at>now()-interval '1 hour')>=200 then
 raise exception 'Callback requests temporarily busy'; end if;
 insert into public.website_enquiries(phone,category) values(p_phone,trim(p_category)) on conflict(phone,enquiry_day) do nothing;
end $$;
revoke all on function public.request_callback(text,text) from public;
grant execute on function public.request_callback(text,text) to anon,authenticated;
commit;
