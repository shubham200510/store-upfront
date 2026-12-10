-- Rate-limited, validated analytics insert (replaces open anon insert)
create or replace function public.record_analytics_event(
  p_business_id uuid,
  p_event_type text,
  p_referrer text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.businesses b
    where b.id = p_business_id and b.is_active
  ) then
    return;
  end if;

  if (
    select count(*) from public.analytics_events e
    where e.business_id = p_business_id
      and e.created_at > now() - interval '1 minute'
  ) >= 60 then
    return;
  end if;

  insert into public.analytics_events (business_id, event_type, referrer)
  values (p_business_id, p_event_type, left(p_referrer, 500));
exception
  when check_violation then
    return;
end;
$$;

revoke all on function public.record_analytics_event(uuid, text, text) from public;
grant execute on function public.record_analytics_event(uuid, text, text) to anon, authenticated;