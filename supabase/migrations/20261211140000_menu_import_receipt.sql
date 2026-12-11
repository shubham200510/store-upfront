begin;
create index sections_menu_lookup_idx on public.sections (business_id,lower(trim(title)));
create index items_menu_lookup_idx on public.items (business_id,section_id,lower(trim(name)));
-- Serialize imports for one shop. Different shops can import independently.
create function public.import_reviewed_menu(p_shop uuid, p_rows jsonb)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  r jsonb; s public.sections; i public.items;
  title_text text; item_text text; amount numeric;
  section_rows jsonb := '[]'; item_rows jsonb := '[]'; skipped int := 0;
begin
  perform 1 from public.businesses where id=p_shop and public.is_business_owner(p_shop) for update;
  if not found then raise exception 'Shop access required' using errcode='42501'; end if;
  if jsonb_typeof(p_rows) is distinct from 'array' or octet_length(p_rows::text)>100000 then raise exception 'Invalid menu'; end if;
  if jsonb_array_length(p_rows) not between 1 and 80 then raise exception 'Review 1 to 80 items at a time'; end if;
  for r in select value from jsonb_array_elements(p_rows) loop
    title_text := trim(r->>'section'); item_text := trim(r->>'name');
    if jsonb_typeof(r->'section') is distinct from 'string' or length(title_text) not between 1 and 80
      or jsonb_typeof(r->'name') is distinct from 'string' or length(item_text) not between 1 and 120
      or jsonb_typeof(r->'price') is distinct from 'number' then raise exception 'Review item name, section and price'; end if;
    amount := (r->>'price')::numeric;
    if amount not between 0 and 99999999.99 or round(amount,2) <> amount then raise exception 'Invalid price'; end if;
    select * into s from public.sections where business_id=p_shop and lower(trim(title))=lower(title_text)
      order by sort_order,id limit 1;
    if not found then
      insert into public.sections(business_id,title,sort_order) select p_shop,title_text,coalesce(max(sort_order)+1,0)
        from public.sections where business_id=p_shop returning * into s;
    end if;
    if not section_rows @> jsonb_build_array(jsonb_build_object('id',s.id)) then
      section_rows := section_rows || jsonb_build_array(to_jsonb(s));
    end if;
    select * into i from public.items where business_id=p_shop and section_id=s.id and lower(trim(name))=lower(item_text)
      order by sort_order,id limit 1;
    if found then
      skipped := skipped+1;
    else
      insert into public.items(business_id,section_id,name,price,sort_order)
        select p_shop,s.id,item_text,amount,coalesce(max(sort_order)+1,0) from public.items
        where business_id=p_shop and section_id=s.id returning * into i;
    end if;
    item_rows := item_rows || jsonb_build_array(to_jsonb(i));
  end loop;
  return jsonb_build_object('sections',section_rows,'items',item_rows,'skipped',skipped);
end;
$$;

-- Assemble one order under the caller's RLS in a single database snapshot.
create function public.order_receipt(p_shop uuid,p_order uuid)
returns jsonb language sql stable security invoker set search_path='' as $$
  select jsonb_build_object('shop',b.name,'number',o.order_number,'date',o.created_at,
    'customer',o.customer_name,'status',o.status,'subtotal',o.subtotal,'addons',o.addon_total,'total',o.grand_total,
    'lines',coalesce((select jsonb_agg(jsonb_build_object('name',l.item_name,'qty',l.quantity,'price',l.unit_price,'total',l.line_total,
      'extras',coalesce((select jsonb_agg(jsonb_build_object('name',a.addon_name,'qty',a.quantity*l.quantity,'total',a.total)
        order by a.created_at,a.id) from public.order_line_addons a where a.order_line_id=l.id),'[]'))
      order by l.created_at,l.id) from public.order_lines l where l.order_id=o.id),'[]'))
  from public.orders o join public.businesses b on b.id=o.business_id
  where o.id=p_order and o.business_id=p_shop and public.is_business_owner(p_shop);
$$;
revoke all on function public.import_reviewed_menu(uuid,jsonb),public.order_receipt(uuid,uuid) from public,anon;
grant execute on function public.import_reviewed_menu(uuid,jsonb),public.order_receipt(uuid,uuid) to authenticated;
commit;
