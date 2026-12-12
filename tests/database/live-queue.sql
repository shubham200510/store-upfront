begin;
insert into auth.users(id) values('f0000000-0000-4000-8000-000000000001'),('f0000000-0000-4000-8000-000000000002');
insert into public.businesses(id,slug,name,category,whatsapp_number,owner_user_id) values
 ('a0000000-0000-4000-8000-000000000001','queue-salon','Salon','salon','9999999999','f0000000-0000-4000-8000-000000000001'),
 ('a0000000-0000-4000-8000-000000000002','queue-clinic','Clinic','clinic','9999999999','f0000000-0000-4000-8000-000000000002');
insert into public.sections(id,business_id,title) values('b0000000-0000-4000-8000-000000000001','a0000000-0000-4000-8000-000000000001','Hair');
insert into public.items(id,business_id,section_id,name,price,metadata) values
 ('c0000000-0000-4000-8000-000000000001','a0000000-0000-4000-8000-000000000001','b0000000-0000-4000-8000-000000000001','Cut',250,'{"duration_minutes":45}');
insert into public.queue_senders(business_id,phone_id,wa_number,template_name,vault_secret_id,enabled)
 values ('a0000000-0000-4000-8000-000000000001','111111','919999999999','test',vault.create_secret('fixture-only'),true);
set local role authenticated;
set local request.jwt.claims='{"sub":"f0000000-0000-4000-8000-000000000001","role":"authenticated"}';
do $$ declare shop uuid:='a0000000-0000-4000-8000-000000000001'; other uuid:='a0000000-0000-4000-8000-000000000002';
 today date:=(now() at time zone 'Asia/Kolkata')::date;
begin
 assert not has_function_privilege('authenticated','public.queue_due()','execute');
 assert not has_table_privilege('authenticated','public.queue_tokens','select');
 begin perform public.queue_manage(other,'open',null,10,today);raise exception 'Cross-shop management';exception when insufficient_privilege then null;end;
 begin perform public.queue_view(other,null,true);raise exception 'Cross-shop view';exception when insufficient_privilege then null;end;
 perform public.queue_manage(shop,'open',null,10,today);
end $$;
reset role;
set local role anon;
set local request.jwt.claims='{"role":"anon"}';
do $$ declare shop uuid:='a0000000-0000-4000-8000-000000000001'; k uuid:=gen_random_uuid(); v jsonb;
begin
 assert not has_table_privilege('anon','public.queue_tokens','select');
 assert not has_function_privilege('anon','public.queue_claim(uuid)','execute');
 begin perform public.queue_view(shop,null,true);raise exception 'Guest read staff line';exception when insufficient_privilege then null;end;
 v:=public.queue_join(shop,k,array['c0000000-0000-4000-8000-000000000001'::uuid]);
 assert v#>>'{mine,num}'='1' and v->>'line' is null;
 assert public.queue_join(shop,k)->>'waiting'='1';
 assert public.queue_view(shop,gen_random_uuid())->>'mine' is null;
 perform set_config('test.ticket',k::text,true);
 perform set_config('test.code',v#>>'{mine,code}',true);
end $$;
reset role;
set local request.jwt.claims='{"sub":"f0000000-0000-4000-8000-000000000001","role":"authenticated"}';
do $$ declare shop uuid:='a0000000-0000-4000-8000-000000000001'; k uuid:=current_setting('test.ticket')::uuid;
 day date:=(now() at time zone 'Asia/Kolkata')::date; code uuid:=current_setting('test.code')::uuid;
 attempt uuid; board jsonb; k2 uuid:=gen_random_uuid();
begin
 assert (select duration from public.queue_tokens where lookup_key=k)=45;
 perform public.queue_inbound('222222','919999999999',code,false,now());
 assert public.queue_view(shop,k)#>>'{mine,reminder}'='off';
 perform public.queue_inbound('111111','919999999999',code,false,now());
 perform public.queue_inbound('111111','919999999998',code,false,now());
 assert public.queue_view(shop,k)#>>'{mine,reminder}'='scheduled';
 assert exists(select from public.queue_due() where ticket=k);
 perform public.queue_manage(shop,'delay',null,31,day);
 assert not exists(select from public.queue_due() where ticket=k);
 assert public.queue_claim(k) is null;
 update public.queue_tokens set eta=now()+interval '30 min' where lookup_key=k;
 assert exists(select from public.queue_due() where ticket=k);
 attempt:=(public.queue_claim(k)->>'attempt')::uuid;
 assert attempt is not null and public.queue_claim(k) is null;
 perform public.queue_result(attempt,'accepted','fixture');
 perform public.queue_delivery('222222','fixture','delivered',attempt);
 assert public.queue_view(shop,k)#>>'{mine,reminder}'='accepted';
 perform public.queue_delivery('111111','fixture','delivered',attempt);
 assert public.queue_view(shop,k)#>>'{mine,reminder}'='delivered';
 board:=public.queue_manage(shop,'next',1,15,day);
 assert board->>'serving'='1' and board->>'waiting'='0';
 assert (select phone is null from public.queue_tokens where lookup_key=k);
 -- Keep the fixture valid even within 45 minutes of midnight IST.
 update public.queue_boards set next_at=now() where business_id=shop;
 board:=public.queue_join(shop,k2);
 assert board#>>'{mine,ahead}'='1';
 perform public.queue_inbound('111111','919999999999',(board#>>'{mine,code}')::uuid,false,now());
 perform public.queue_inbound('111111','919999999999',null,true,now());
 assert public.queue_claim(k2) is null;
 assert public.queue_view(shop,k2)#>>'{mine,reminder}'='stopped';
 assert public.queue_leave(shop,k2,true)#>>'{mine,state}'='cancelled';
 assert public.queue_manage(shop,'finish',1,15,day)->>'serving' is null;
 assert public.queue_view(shop,k)#>>'{mine,state}'='done';
end $$;
rollback;
