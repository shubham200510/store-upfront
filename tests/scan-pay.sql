begin;
insert into auth.users(id) values('f0000000-0000-4000-8000-000000000001'),('f0000000-0000-4000-8000-000000000002');
insert into public.businesses(id,slug,name,category,whatsapp_number,owner_user_id) values
 ('a0000000-0000-4000-8000-000000000001','quick-cafe','Quick Cafe','cafe','9999999999','f0000000-0000-4000-8000-000000000001'),
 ('a0000000-0000-4000-8000-000000000002','other-cafe','Other Cafe','cafe','9999999999','f0000000-0000-4000-8000-000000000002');
insert into public.sections(id,business_id,title) values('b0000000-0000-4000-8000-000000000001','a0000000-0000-4000-8000-000000000001','Tea');
insert into public.items(id,business_id,section_id,name,price) values
 ('c0000000-0000-4000-8000-000000000001','a0000000-0000-4000-8000-000000000001','b0000000-0000-4000-8000-000000000001','Chai',20);
insert into public.gateway_accounts(id,business_id,mode,app_id,vault_secret_id,enabled) values
 ('d0000000-0000-4000-8000-000000000001','a0000000-0000-4000-8000-000000000001','sandbox','test',gen_random_uuid(),true);
set local role authenticated;
set local request.jwt.claims='{"sub":"f0000000-0000-4000-8000-000000000001","role":"authenticated"}';
do $$ declare shop uuid:='a0000000-0000-4000-8000-000000000001'; code uuid;
begin
 perform public.configure_quick_orders(shop,true);
 code:=public.table_code(shop,4,false);
 assert public.table_code(shop,4,false)=code;
 perform set_config('test.seat',code::text,true);
 begin perform public.table_code('a0000000-0000-4000-8000-000000000002',4,false);
   raise exception 'Cross-shop QR'; exception when insufficient_privilege then null;end;
 assert not has_table_privilege('authenticated','public.gateway_accounts','select');
 assert not has_function_privilege('authenticated','public.gateway_context(uuid,text,boolean)','execute');
end $$;
reset role;
set local role anon;
do $$ declare shop uuid:='a0000000-0000-4000-8000-000000000001';
 p jsonb:='{"business_id":"a0000000-0000-4000-8000-000000000001","request_id":"e0000000-0000-4000-8000-000000000001","table_number":4,"items":[{"item_id":"c0000000-0000-4000-8000-000000000001","quantity":2}]}';
 r jsonb;
begin
 assert public.read_storefront('quick-cafe')#>>'{business,instant_upi}'='true';
 assert public.read_storefront('other-cafe')#>>'{business,instant_upi}'='false';
 assert not has_function_privilege('anon','public.capture_checkout(uuid,uuid,uuid,bigint,text)','execute');
 p:=p||jsonb_build_object('table_token',current_setting('test.seat'));
 begin perform public.place_store_order(p||'{"table_number":5}','later');
   raise exception 'Forged table' using errcode='XX000'; exception when raise_exception then assert sqlerrm='Rescan table QR';end;
 r:=public.place_store_order(p,'later');
 assert r->>'status'='confirmed' and r->>'grand_total'='40.00';
 assert r=public.place_store_order(p,'later');
 p:=p||'{"request_id":"e0000000-0000-4000-8000-000000000002","customer_phone":"9999999999"}';
 begin perform public.place_store_order(p||'{"expected_paise":5}','upi');
   raise exception 'Price mismatch not blocked' using errcode='XX000'; exception when raise_exception then assert sqlerrm='Cart price changed';end;
 r:=public.place_store_order(p,'upi');
 assert r->>'gateway'='true' and r->>'received_at' is null and r->>'payee_vpa' is null;
 perform set_config('test.order',r->>'order_id',true);
 assert public.checkout_receipt(shop,(r->>'order_id')::uuid,p->>'request_id') is null;
 assert public.checkout_progress(shop,(r->>'order_id')::uuid,gen_random_uuid()::text) is null;
 assert public.checkout_progress(shop,(r->>'order_id')::uuid,p->>'request_id')->>'paid'='false';
end $$;
reset role;
set local role authenticated;
do $$ declare shop uuid:='a0000000-0000-4000-8000-000000000001'; oid uuid:=current_setting('test.order')::uuid;
begin
 assert (select count(*) from public.orders where business_id=shop and table_number=4)=2;
 assert (select count(*) from public.customers where business_id=shop)=1;
 begin perform public.confirm_bank_receipt(shop,oid,'123456789012');
   raise exception 'Manual override' using errcode='XX000';exception when raise_exception then assert sqlerrm='Payment verification required';end;
 begin perform public.update_order_status(oid,'preparing');
   raise exception 'Premature preparation' using errcode='XX000';exception when raise_exception then assert sqlerrm='Payment verification required';end;
end $$;
reset role;
set local role service_role;
do $$ declare shop uuid:='a0000000-0000-4000-8000-000000000001';g uuid:='d0000000-0000-4000-8000-000000000001';oid uuid:=current_setting('test.order')::uuid;
begin
 begin perform public.capture_checkout(shop,g,oid,30,'1000001');
   raise exception 'Wrong total';exception when no_data_found then null;end;
 begin perform public.capture_checkout(gen_random_uuid(),g,oid,4000,'1000001');
   raise exception 'Wrong shop';exception when no_data_found then null;end;
 perform public.capture_checkout(shop,g,oid,4000,'1000001');
 perform public.capture_checkout(shop,g,oid,4000,'1000001');
end $$;
reset role;
set local role anon;
do $$ declare r jsonb:=public.checkout_progress('a0000000-0000-4000-8000-000000000001',current_setting('test.order')::uuid,'e0000000-0000-4000-8000-000000000002');
begin
 assert public.checkout_receipt('a0000000-0000-4000-8000-000000000001',current_setting('test.order')::uuid,'e0000000-0000-4000-8000-000000000002')->>'bank_reference'='CF-1000001';
 assert public.checkout_receipt('a0000000-0000-4000-8000-000000000002',current_setting('test.order')::uuid,'e0000000-0000-4000-8000-000000000002') is null;
 assert public.checkout_receipt('a0000000-0000-4000-8000-000000000001',current_setting('test.order')::uuid,gen_random_uuid()::text) is null;
 assert r->>'paid'='true' and r->>'status'='confirmed' and not (r?'customer_phone');
end $$;
rollback;
