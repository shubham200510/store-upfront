-- Disposable database only. No changes survive this transaction.
begin;
insert into auth.users(id) values ('f0000000-0000-4000-8000-000000000001'), ('f0000000-0000-4000-8000-000000000002');
insert into public.businesses(id,slug,name,category,whatsapp_number,owner_user_id) values
('a0000000-0000-4000-8000-000000000001','fixture-a','Fixture A','cafe','9999999999','f0000000-0000-4000-8000-000000000001'),
('a0000000-0000-4000-8000-000000000002','fixture-b','Fixture B','cafe','9999999999','f0000000-0000-4000-8000-000000000002');
insert into public.sections(business_id,title,is_active) values
('a0000000-0000-4000-8000-000000000001','Shown',true),
('a0000000-0000-4000-8000-000000000001','Hidden',false),
('a0000000-0000-4000-8000-000000000002','Other',true);
insert into public.items(business_id,section_id,name,price)
  select business_id,id,'Coffee '||n,90 from public.sections cross join generate_series(1,1001) n
  where business_id='a0000000-0000-4000-8000-000000000001' and title='Shown';
insert into public.items(business_id,section_id,name,price)
  select business_id,id,'Private',100 from public.sections where title in ('Hidden','Other') and business_id::text like 'a0000000-%';
do $$
declare other uuid;
begin
  insert into public.customers(business_id,name,phone,whatsapp_number)
    values('a0000000-0000-4000-8000-000000000002','Buyer','9999999999','9999999999') returning id into other;
  begin
    insert into public.orders(business_id,customer_id,order_number,request_id,customer_name,customer_phone,subtotal,addon_total,grand_total)
      values('a0000000-0000-4000-8000-000000000001',other,'TEST-1','test-request','Test buyer','9999999999',80,10,90);
    raise exception 'Cross-shop customer attached';
  exception when foreign_key_violation then null; end;
end $$;
set local role anon;
do $$
declare a jsonb:=public.read_storefront('fixture-a');
begin
  assert a->>'layout'='classic' and not (a->'business' ? 'owner_user_id');
  assert jsonb_array_length(a->'sections')=1 and jsonb_array_length(a#>'{sections,0,items}')=1001;
  assert a::text not like '%Private%';
  assert not has_column_privilege('anon','public.businesses','owner_user_id','select');
  perform set_config('test.revision',a->>'revision',true);
end $$;
reset role;
update public.businesses set is_active=false where slug='fixture-b';
set local role anon;
do $$ begin
  assert public.read_storefront('fixture-b') is null;
  assert public.read_storefront('fixture-a',current_setting('test.revision')::uuid)='{"unchanged":true}'::jsonb;
end $$;
reset role;
update public.businesses set is_active=true where slug='fixture-b';
set local role authenticated;
set local request.jwt.claims = '{"sub":"f0000000-0000-4000-8000-000000000001","role":"authenticated"}';
do $$
declare a uuid:='a0000000-0000-4000-8000-000000000001'; b uuid:='a0000000-0000-4000-8000-000000000002';
begin
  assert not exists(select from public.businesses where id=b);
  assert not exists(select from public.items where business_id=b);
  assert not exists(select from public.storefront_versions where business_id=b);
  update public.items set price=1 where business_id=b;
  assert not found;
  update public.items set price=91 where business_id=a and name='Coffee 1';
  assert found;
  assert (select revision from public.storefront_versions where business_id=a)<>current_setting('test.revision')::uuid;
  begin
    perform public.agency_directory('', '{}','All',0,false,true);
    raise exception 'Owner viewed the directory';
  exception when insufficient_privilege then null; end;
  begin
    perform public.publish_shop_layout(a,'studio',0);
    raise exception 'Owner was able to publish';
  exception when insufficient_privilege then null; end;
end $$;
set local request.jwt.claims = '{"sub":"f0000000-0000-4000-8000-000000000001","role":"authenticated","app_metadata":{"role":"super_admin"}}';
do $$
declare a uuid:='a0000000-0000-4000-8000-000000000001'; b uuid:='a0000000-0000-4000-8000-000000000002'; saved jsonb;
begin
  begin
    update public.sections set business_id=b where business_id=a and title='Shown';
    raise exception 'Section moved';
  exception when check_violation or foreign_key_violation then null; end;
  saved:=public.agency_directory('fixture-a','{}','Live',3,false,true);
  assert saved->>'total'='1' and saved->>'page'='0' and saved#>>'{rows,0}'=a::text;
  assert jsonb_array_length(saved->'shops')<=15;
  saved:=public.publish_shop_layout(a,'studio',0);
  assert saved->>'layout'='studio' and saved->>'layout_version'='1';
  assert public.publish_shop_layout(a,'studio',0)=saved;
  assert (select layout from public.storefront_versions where business_id=b)='classic';
  assert (select count(*) from public.storefront_layout_history where business_id=a and previous_layout='classic')=1;
  begin
    perform public.publish_shop_layout(a,'market',0);
    raise exception 'Stale preview published';
  exception when serialization_failure then null; end;
  begin
    perform public.publish_shop_layout(a,'other',1);
    raise exception 'Invalid theme';
  exception when check_violation then null; end;
end $$;
reset role;
insert into public.businesses(slug,name,category,whatsapp_number)
  select 'batch-shop-'||n,'Batch Fixture','cafe','9999999999' from generate_series(1,24) n;
insert into public.shop_operations(business_id,plan,renewal,setup,dispatch)
  select id,'Growth',(now() at time zone 'Asia/Kolkata')::date+5,'Ready','Shipped'
    from public.businesses where slug like 'batch-shop-%';
set local role authenticated;
do $$
declare first_page jsonb;second_page jsonb;last_page jsonb;
begin
  first_page:=public.agency_directory('batch-shop-','{}','All',0,false,false);
  second_page:=public.agency_directory('batch-shop-','{}','Dispatch',1,false,false);
  last_page:=public.agency_directory('batch-shop-','{}','Renewing soon',2,false,false);
  assert first_page->>'total'='24' and jsonb_array_length(first_page->'shops')=10;
  assert second_page->>'page'='1' and jsonb_array_length(second_page->'shops')=10;
  assert last_page->>'page'='2' and jsonb_array_length(last_page->'shops')=4;
  assert (last_page#>>'{planCounts,Growth}')::int>=24;
  assert (select count(distinct value) from jsonb_array_elements(
    (first_page->'rows')||(second_page->'rows')||(last_page->'rows')))=24;
end $$;
reset role;
set local role anon;
do $$ begin
  assert public.read_storefront('fixture-a')->>'layout'='studio';
end $$;
rollback;
