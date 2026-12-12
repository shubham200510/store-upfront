begin;
-- Keep the default dashboard response bounded. Include five oldest setups separately.
create function public.agency_directory(p_search text,p_categories text[],p_filter text,p_page int,p_demos boolean,p_overview boolean)
returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare
  result jsonb;
  query_text text:=lower(trim(coalesce(p_search,'')));
  today date:=(now() at time zone 'Asia/Kolkata')::date;
begin
  if auth.uid() is null or (auth.jwt()->'app_metadata'->>'role') is distinct from 'super_admin' then
    raise exception 'Agency access required' using errcode='42501';
  end if;
  with scope as materialized (
    select b.id,b.name,b.created_at,b.is_active,o.plan,o.setup,o.dispatch,o.renewal,
      (query_text='' or strpos(lower(concat_ws(' ',b.name,b.city,b.slug,b.whatsapp_number,b.phone,b.category)),query_text)>0
        or b.category::text=any(p_categories)) as matches
    from public.businesses b left join public.shop_operations o on o.business_id=b.id
    where (b.id::text ~ '^10000000-0000-4000-8000-0000000000(0[1-9]|1[0-5])$')=p_demos
  ), matched as (
    select id,name,created_at,renewal from scope where matches and case p_filter
      when 'All' then true when 'Live' then is_active
      when 'Dispatch' then dispatch in ('Design','Print ready','Shipped')
      when 'Pending setup' then setup is distinct from 'Ready'
      when 'Renewing soon' then renewal between today and today+30 else false end
  ), totals as (
    select count(*) as n from matched
  ), selected_page as (
    select least(greatest(0,p_page),greatest(0,(n-1)/10)) as idx from totals
  ), page_rows as (
    select id from matched order by
      case when p_filter='Pending setup' then created_at end,
      case when p_filter='Renewing soon' then renewal end,
      name,id limit 10 offset (select idx*10 from selected_page)
  ), queue as (
    select id from scope where p_overview and setup is distinct from 'Ready' order by created_at,id limit 5
  ), included as (
    select id from page_rows union select id from queue
  )
  select jsonb_build_object(
    'total',(select n from totals),'page',(select idx from selected_page),
    'planCounts',case when p_filter='Renewing soon' then coalesce((select jsonb_object_agg(plan,n)
      from (select plan,count(*) n from scope where is_active and plan is not null group by plan) counts),'{}')
      else '{}'::jsonb end,
    'live',(select count(*) from scope where is_active),
    'pending',(select count(*) from scope where setup is distinct from 'Ready'),
    'dispatch',(select count(*) from scope where dispatch in ('Design','Print ready','Shipped')),
    'shops',coalesce((select jsonb_agg(b order by b.name,b.id) from public.businesses b join included using(id)),'[]'),
    'rows',coalesce((select jsonb_agg(id) from page_rows),'[]'),
    'queue',coalesce((select jsonb_agg(id) from queue),'[]'),
    'ops',coalesce((select jsonb_agg(o) from public.shop_operations o join included on o.business_id=included.id),'[]')
  ) into result;
  return result;
end $$;
revoke all on function public.agency_directory(text,text[],text,int,boolean,boolean) from public,anon;
grant execute on function public.agency_directory(text,text[],text,int,boolean,boolean) to authenticated;
commit;
