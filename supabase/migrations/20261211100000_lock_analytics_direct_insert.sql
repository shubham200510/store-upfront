-- Close direct anonymous writes. Analytics now go through record_analytics_event().
drop policy if exists "Public records analytics events" on public.analytics_events;
revoke insert on table public.analytics_events from anon;