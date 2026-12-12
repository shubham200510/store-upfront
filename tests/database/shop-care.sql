begin;
insert into auth.users(id) values('f0000000-0000-4000-8000-000000000001');
insert into public.businesses(id,slug,name,category,whatsapp_number,owner_user_id,is_active) values
 ('a0000000-0000-4000-8000-000000000001','care-test-1','Shop A','cafe','9999999999','f0000000-0000-4000-8000-000000000001',true),
 ('a0000000-0000-4000-8000-000000000002','care-test-2','Shop B','cafe','9999999999',null,true);
insert into public.customers(id,business_id,name,phone) values
 ('c0000000-0000-4000-8000-000000000001','a0000000-0000-4000-8000-000000000001','A','+919999999999'),
 ('c0000000-0000-4000-8000-000000000002','a0000000-0000-4000-8000-000000000002','B','+919999999999');
insert into public.queue_senders(business_id,phone_id,wa_number,template_name,vault_secret_id,enabled)
 values ('a0000000-0000-4000-8000-000000000001','111111','919999999999','test',vault.create_secret('fixture-only'),true);
set local role authenticated;
set local request.jwt.claims='{"sub":"f0000000-0000-4000-8000-000000000001","role":"authenticated"}';
do $$ declare shop uuid:='a0000000-0000-4000-8000-000000000001';
begin
 assert not has_function_privilege('authenticated','public.care_claim(text,text,text,timestamptz)','execute');
 assert not has_table_privilege('anon','public.stamp_cards','select');
 begin perform public.manage_care('a0000000-0000-4000-8000-000000000002','configure','{}');raise exception 'Wrong tenant';exception when insufficient_privilege then null;end;
 perform public.manage_care(shop,'configure','{"goal":2,"reward":"Tea","earning":true,"receptionist":true}');
 begin perform public.manage_care(shop,'join','{"customer":"c0000000-0000-4000-8000-000000000002","consent":true}');raise exception 'Wrong customer';exception when insufficient_privilege then null;end;
 perform public.manage_care(shop,'join','{"customer":"c0000000-0000-4000-8000-000000000001","consent":true}');
end $$;
reset role;
insert into public.orders(business_id,customer_id,order_number,request_id,customer_name,customer_phone,subtotal,grand_total)
 select 'a0000000-0000-4000-8000-000000000001','c0000000-0000-4000-8000-000000000001','CARE-'||i,'req'||i,'A','9999999999',50,50 from generate_series(1,3) i;
update public.orders set status='cancelled' where order_number='CARE-3' and business_id='a0000000-0000-4000-8000-000000000001';
update public.orders set status='completed' where order_number in ('CARE-1','CARE-2') and business_id='a0000000-0000-4000-8000-000000000001';
update public.orders set status='completed' where order_number='CARE-1' and business_id='a0000000-0000-4000-8000-000000000001';
set local role service_role;
do $$ declare v jsonb;
begin
 v:=public.care_claim('111111','919999999999','abc',now());
 assert v->>'name'='Shop A' and v->>'balance'='2' and v->>'secret'='fixture-only';
 assert public.care_claim('111111','919999999999','abc',now()) is null;
 assert public.care_claim('111111','919999999999','late',now()-interval '1 hour') is null;
 perform public.care_result('a0000000-0000-4000-8000-000000000001','abc','help');
 assert public.care_claim('111111','919999999999','next',now()) is null;
end $$;
reset role;
set local role authenticated;
do $$ declare shop uuid:='a0000000-0000-4000-8000-000000000001';
 arg jsonb:='{"customer":"c0000000-0000-4000-8000-000000000001","request":"e0000000-0000-4000-8000-000000000001","expected":0}';
begin
 assert (select stamps=2 from public.stamp_cards where business_id=shop);
 perform public.manage_care(shop,'redeem',arg);
 perform public.manage_care(shop,'redeem',arg);
 assert (select stamps=0 and redeemed=1 from public.stamp_cards where business_id=shop);
 perform public.manage_care(shop,'leave',arg);
 assert (select not active from public.stamp_cards where business_id=shop);
end $$;
rollback;
