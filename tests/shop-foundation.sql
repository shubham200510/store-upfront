-- Run on an isolated test database with migrations applied.
begin;
insert into auth.users(id) values ('f0000000-0000-4000-8000-000000000001'), ('f0000000-0000-4000-8000-000000000002');
insert into public.businesses(id,slug,name,category,whatsapp_number,owner_user_id) values
('a0000000-0000-4000-8000-000000000001','fixture-a','Fixture A','cafe','9999999999','f0000000-0000-4000-8000-000000000001'),
('a0000000-0000-4000-8000-000000000002','fixture-b','Fixture B','cafe','9999999999','f0000000-0000-4000-8000-000000000002');
set local role authenticated;
set local request.jwt.claims = '{"sub":"f0000000-0000-4000-8000-000000000001","role":"authenticated"}';
do $$
declare
  a uuid := 'a0000000-0000-4000-8000-000000000001';
  b uuid := 'a0000000-0000-4000-8000-000000000002';
  n integer;
begin
  select count(*) into n from public.apply_catalog_starter(a, array['Meals','Beverages']);
  assert n = 2;
  begin
    perform public.apply_catalog_starter(a, array['Meals']);
    raise exception 'Unexpected repeat application' using errcode = 'XX000';
  exception when raise_exception then assert sqlerrm like 'This catalog already%'; end;
  begin
    perform public.apply_catalog_starter(b, array['Meals']);
    raise exception 'Shop scope missing';
  exception when insufficient_privilege then null; end;
  begin
    perform public.reserve_shop_ai_draft(b);
    raise exception 'Shop scope missing';
  exception when insufficient_privilege then null; end;
  for i in 1..20 loop assert public.reserve_shop_ai_draft(a); end loop;
  assert not public.reserve_shop_ai_draft(a);
end;
$$;
reset role;
do $$
declare
  a uuid := 'a0000000-0000-4000-8000-000000000001';
  b uuid := 'a0000000-0000-4000-8000-000000000002';
  product uuid;
begin
  insert into public.items(business_id,section_id,name,price)
    select a,id,'Coffee',50 from public.sections where business_id=a limit 1 returning id into product;
  insert into public.item_addons(business_id,item_id,name) values (a,product,'Milk');
  begin
    insert into public.item_addons(business_id,item_id,name) values (b,product,'Milk');
    raise exception 'Expected shop-scoped foreign key';
  exception when foreign_key_violation then null; end;
end;
$$;
insert into public.orders(id,business_id,order_number,request_id,customer_name,customer_phone,subtotal,addon_total,grand_total)
values ('b0000000-0000-4000-8000-000000000001','a0000000-0000-4000-8000-000000000001','TEST-R1','test-request','Test buyer','9999999999',80,10,90);
insert into public.order_lines(id,order_id,item_name,quantity,unit_price,line_total) values
('c0000000-0000-4000-8000-000000000001','b0000000-0000-4000-8000-000000000001','Tea',2,40,80);
insert into public.order_line_addons(order_line_id,addon_name,quantity,unit_price,total) values
('c0000000-0000-4000-8000-000000000001','Milk',1,5,10);
set local role authenticated;
do $$
declare
  a uuid := 'a0000000-0000-4000-8000-000000000001';
  b uuid := 'a0000000-0000-4000-8000-000000000002';
  o uuid := 'b0000000-0000-4000-8000-000000000001'; value jsonb;
begin
  value := public.import_reviewed_menu(a,'[{"section":"Lunch","name":"Dal","price":80},{"section":"Lunch","name":"Rice","price":60}]');
  assert jsonb_array_length(value->'items') = 2 and value->>'skipped'='0';
  value := public.import_reviewed_menu(a,'[{"section":"lunch","name":"dal","price":1}]');
  assert value->>'skipped'='1' and (value#>>'{items,0,price}')::numeric=80;
  begin
    perform public.import_reviewed_menu(a,'[{"section":"Partial","name":"First","price":5},{"section":"Partial","name":"Bad","price":null}]');
    raise exception 'Expected rollback' using errcode='XX000';
  exception when raise_exception then assert sqlerrm='Review item name, section and price'; end;
  assert not exists(select 1 from public.sections where title='Partial' and business_id=a);
  begin
    perform public.import_reviewed_menu(b,'[{"section":"Lunch","name":"Dal","price":80}]');
    raise exception 'Unexpected write';
  exception when insufficient_privilege then null; end;
  value := public.order_receipt(a,o);
  assert value->>'shop'='Fixture A' and (value->>'total')::numeric=90 and value#>>'{lines,0,extras,0,qty}'='2';
  assert public.order_receipt(b,o) is null;
  perform set_config('request.jwt.claims','{"sub":"f0000000-0000-4000-8000-000000000002","role":"authenticated"}',true);
  assert public.order_receipt(a,o) is null;
end;
$$;
rollback;
