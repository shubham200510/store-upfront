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
rollback;
