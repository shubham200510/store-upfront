-- Exercise the same guest and owner RPCs as the web checkout, using rolled-back fixtures.
begin;
insert into auth.users(id) values ('f0000000-0000-4000-8000-000000000001'),('f0000000-0000-4000-8000-000000000002');
insert into public.businesses(id,slug,name,category,whatsapp_number,is_active,upi_vpa,upi_mcc,owner_user_id)
values ('a0000000-0000-4000-8000-000000000001','fixture-checkout','Test Cafe','cafe','9999999999',true,'merchant@test','5812','f0000000-0000-4000-8000-000000000001');
insert into public.sections(id,business_id,title) values
('b0000000-0000-4000-8000-000000000001','a0000000-0000-4000-8000-000000000001','Drinks');
insert into public.items(id,business_id,section_id,name,price) values
('c0000000-0000-4000-8000-000000000001','a0000000-0000-4000-8000-000000000001','b0000000-0000-4000-8000-000000000001','Tea',20.5);
set local role anon;
do $$
declare payload jsonb := '{"business_id":"a0000000-0000-4000-8000-000000000001","request_id":"fixture-upi","customer_name":"Buyer","customer_phone":"9999999999","grand_total":1,"items":[{"item_id":"c0000000-0000-4000-8000-000000000001","quantity":2}]}'; result jsonb;
begin
 result := public.place_store_order(payload,'upi');
 assert result->>'payee_vpa'='merchant@test' and (result->>'grand_total')::numeric=41;
 assert result = public.place_store_order(payload,'upi');
 perform set_config('test.upi_order',result->>'order_id',true);
 result := public.place_store_order(payload || '{"request_id":"fixture-later"}','later');
 assert result->>'payee_vpa' is null and (result->>'grand_total')::numeric=41;
end $$;
reset role;
update public.businesses set accepting_orders=false where slug='fixture-checkout';
set local role anon;
do $$ begin
 perform public.place_store_order('{"business_id":"a0000000-0000-4000-8000-000000000001","request_id":"fixture-paused","customer_name":"Buyer","customer_phone":"9999999999","items":[{"item_id":"c0000000-0000-4000-8000-000000000001","quantity":1}]}','later');
 raise exception 'Checkout accepted during pause' using errcode='XX000';
exception when raise_exception then assert sqlerrm='Shop is currently paused'; end $$;
reset role;
set local role authenticated;
set local request.jwt.claims='{"sub":"f0000000-0000-4000-8000-000000000002","role":"authenticated"}';
do $$ begin
 perform public.confirm_bank_receipt('a0000000-0000-4000-8000-000000000001',current_setting('test.upi_order')::uuid,'123456789012');
 raise exception 'Other owner confirmed payment';
exception when insufficient_privilege then null; end $$;
set local request.jwt.claims='{"sub":"f0000000-0000-4000-8000-000000000001","role":"authenticated"}';
do $$ declare a uuid:='a0000000-0000-4000-8000-000000000001'; o uuid:=current_setting('test.upi_order')::uuid; begin
 assert (public.owner_day(a)->>'received')::numeric=0;
 assert (select count(*) from public.orders where business_id=a)=2;
 perform public.confirm_bank_receipt(a,o,'123456789012');
 perform public.confirm_bank_receipt(a,o,'123456789012');
 assert (public.owner_day(a)->>'received')::numeric=41 and public.order_receipt(a,o)->>'bank_reference'='123456789012';
 assert (select count(*) from public.platform_plans)=0;
end $$;
set local request.jwt.claims='{"sub":"f0000000-0000-4000-8000-000000000002","app_metadata":{"role":"super_admin"}}';
insert into public.subscription_collections(business_id,amount,reference) values ('a0000000-0000-4000-8000-000000000001',2499,'manual-test');
do $$ begin assert public.annual_subscription_collections()>=2499; end $$;
select public.publish_plan_prices();
reset role;
set local role anon;
do $$ begin assert (select count(*) from public.published_plans)=3; end $$;
rollback;
