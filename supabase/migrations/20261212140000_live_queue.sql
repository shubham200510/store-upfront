begin;
-- One walk-in line per location. Only this non-personal clock is published to Realtime.
create table public.queue_boards(
 business_id uuid primary key references public.businesses on delete cascade,
 service_day date not null,
 accepting boolean not null default true,
 minutes int not null check(minutes between 2 and 120),
 next_at timestamptz not null default now(),
 issued int not null default 0,
 revision uuid not null default gen_random_uuid()
);
create table public.queue_senders(
 business_id uuid primary key references public.businesses on delete cascade,
 phone_id text not null unique check(phone_id ~ '^[0-9]{5,30}$'),
 wa_number text not null unique check(wa_number ~ '^[1-9][0-9]{7,14}$'),
 template_name text not null check(length(template_name)<=512 and template_name ~ '^[a-z0-9_]+$'),
 language_code text not null default 'en_US' check(language_code ~ '^[a-z]{2,3}(_[A-Z]{2})?$'),
 vault_secret_id uuid not null,
 enabled boolean not null default false
);
create table public.queue_tokens(
 business_id uuid references public.businesses on delete cascade,
 service_day date not null,
 num int not null,
 lookup_key uuid not null unique,
 consent_code uuid not null unique default gen_random_uuid(),
 state text not null default 'waiting' check(state in ('waiting','serving','done','cancelled')),
 eta timestamptz not null,
 duration int not null check(duration between 1 and 360),
 created_at timestamptz not null default now(),
 phone text, sender text, consent_at timestamptz,
 reminder text not null default 'off' check(reminder in ('off','scheduled','sending','accepted','delivered','failed','unknown','stopped')),
 attempt_id uuid unique, attempted_at timestamptz, provider_id text unique,
 attempts int not null default 0,
 primary key(business_id,service_day,num)
);
create unique index one_current_token on public.queue_tokens(business_id,service_day) where state='serving';
create unique index one_whatsapp_in_line on public.queue_tokens(business_id,service_day,phone)
 where phone is not null and state in ('waiting','serving');
create index queue_alert_due on public.queue_tokens(service_day,eta) where reminder='scheduled' and state='waiting';
create index queue_alert_stop on public.queue_tokens(sender,phone) where phone is not null;
create index queue_old on public.queue_tokens(service_day);
alter table public.queue_boards enable row level security;
alter table public.queue_senders enable row level security;
alter table public.queue_tokens enable row level security;
revoke all on public.queue_boards,public.queue_tokens,public.queue_senders from public,anon,authenticated;
grant select on public.queue_boards to anon,authenticated;
create policy live_queue_clock on public.queue_boards for select to anon using (
 exists(select from public.businesses b where b.id=business_id and b.is_active));
create policy own_queue_clock on public.queue_boards for select to authenticated using(public.is_business_owner(business_id));
do $$ begin
 if exists(select from pg_publication where pubname='supabase_realtime') then
  alter publication supabase_realtime add table public.queue_boards;
 end if;
end $$;

create function public.queue_view(p_shop uuid,p_key uuid default null,p_owner boolean default false) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare day date:=(now() at time zone 'Asia/Kolkata')::date;
 b public.queue_boards; mine public.queue_tokens; sender_number text; total int; current_num int; tail timestamptz;
begin
 if p_owner and not public.is_business_owner(p_shop) then raise insufficient_privilege; end if;
 if not exists(select from public.businesses where id=p_shop and category in ('clinic','salon','chemist') and (is_active or p_owner)) then return null;end if;
 select * into b from public.queue_boards where business_id=p_shop and service_day=day;
 select wa_number into sender_number from public.queue_senders where business_id=p_shop and enabled;
 if b.business_id is null then return jsonb_build_object('day',day,'open',false,'started',false,'wa',sender_number); end if;
 select count(*) filter(where state='waiting'),max(num) filter(where state='serving'),
   max(eta+duration*interval '1 min') filter(where state='waiting')
 into total,current_num,tail from public.queue_tokens where business_id=p_shop and service_day=day;
 select * into mine from public.queue_tokens where business_id=p_shop and service_day=day and lookup_key=p_key;
 return jsonb_build_object('day',day,'started',true,'open',b.accepting,'minutes',b.minutes,'wa',sender_number,
 'serving',current_num,'waiting',total,'next',greatest(now(),b.next_at,tail),
 'mine',case when mine.num is not null then jsonb_build_object('num',mine.num,'state',mine.state,
   'eta',mine.eta,'reminder',mine.reminder,
   'code',case when mine.reminder='off' and mine.state='waiting' and sender_number is not null then mine.consent_code end,
   'ahead',(select count(*) from public.queue_tokens t where t.business_id=p_shop and t.service_day=day
     and t.num<mine.num and t.state in ('waiting','serving'))) end,
 'line',case when p_owner then coalesce((select jsonb_agg(jsonb_build_object('num',t.num,'state',t.state,
    'eta',t.eta,'duration',t.duration,'reminder',t.reminder) order by t.num)
   from public.queue_tokens t where t.business_id=p_shop and t.service_day=day and t.state in ('waiting','serving')),'[]') end);
end $$;

create function public.queue_join(p_shop uuid,p_key uuid,p_items uuid[] default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare day date:=(now() at time zone 'Asia/Kolkata')::date;
 b public.queue_boards; start_at timestamptz; kind text; mins int; n int;
begin
 if p_key is null or cardinality(p_items)>8 then raise exception 'Invalid ticket'; end if;
 select category into kind from public.businesses where id=p_shop and is_active and category in ('clinic','salon','chemist');
 if not found then raise exception 'Unavailable'; end if;
 select * into b from public.queue_boards where business_id=p_shop and service_day=day for update;
 if not found then raise exception 'Closed'; end if;
 if exists(select from public.queue_tokens where business_id=p_shop and service_day=day and lookup_key=p_key)
   then return public.queue_view(p_shop,p_key,false); end if;
 if not b.accepting then raise exception 'Closed'; end if;
 if (select count(*) from public.queue_tokens where business_id=p_shop and service_day=day and state='waiting')>=100
   or (select count(*) from public.queue_tokens where business_id=p_shop and service_day=day and created_at>now()-interval '1 minute')>=15
   then raise exception 'Queue busy'; end if;
 mins:=b.minutes;
 if kind='salon' and cardinality(p_items)>0 then
   select count(*),sum(case when i.metadata->>'duration_minutes' ~ '^[1-9][0-9]{0,2}$'
      then (i.metadata->>'duration_minutes')::int else b.minutes end)
   into n,mins from public.items i join public.sections s on i.section_id=s.id and s.business_id=i.business_id
   where i.business_id=p_shop and i.id=any(p_items) and s.is_active and i.in_stock;
   if n<>cardinality(p_items) or mins>360 then raise exception 'Review services'; end if;
 end if;
 select greatest(now(),b.next_at,max(eta+duration*interval '1 min')) into start_at from public.queue_tokens
 where business_id=p_shop and service_day=day and state='waiting';
 if (start_at at time zone 'Asia/Kolkata')::date<>day then raise exception 'Full today'; end if;
 insert into public.queue_tokens(business_id,service_day,num,lookup_key,eta,duration)
 values(p_shop,day,b.issued+1,p_key,start_at,mins);
 update public.queue_boards set issued=issued+1,revision=gen_random_uuid() where business_id=p_shop;
 return public.queue_view(p_shop,p_key,false);
end $$;

-- Recompute only waiting estimates. Preserve the time already spent on the current service.
create function public.queue_reflow(p_shop uuid) returns void language sql security definer set search_path='' as $$
 with pending as (
  select t.num,t.service_day,greatest(now(),b.next_at)+coalesce(sum(t.duration) over(
    order by t.num rows between unbounded preceding and 1 preceding),0)*interval '1 minute' as eta
  from public.queue_tokens t join public.queue_boards b using(business_id,service_day)
  where t.business_id=p_shop and t.state='waiting'
 )
 update public.queue_tokens t set eta=p.eta from pending p where t.business_id=p_shop and t.service_day=p.service_day and t.num=p.num;
 update public.queue_boards set revision=gen_random_uuid() where business_id=p_shop;
$$;
revoke all on function public.queue_reflow(uuid) from public,anon,authenticated;

create function public.queue_manage(p_shop uuid,p_action text,p_number int default null,p_minutes int default 15,p_day date default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare day date:=(now() at time zone 'Asia/Kolkata')::date; b public.queue_boards; first_ticket public.queue_tokens; current_num int;
begin
 if not public.is_business_owner(p_shop) or not exists(select from public.businesses where id=p_shop and category in ('clinic','salon','chemist'))
 then raise insufficient_privilege; end if;
 if p_day is distinct from day then raise exception 'Refresh queue'; end if;
 if p_action='open' then
   insert into public.queue_boards(business_id,service_day,minutes) values(p_shop,day,p_minutes)
   on conflict (business_id) do update set service_day=day,accepting=true,issued=0,minutes=p_minutes,next_at=now(),revision=gen_random_uuid()
   where public.queue_boards.service_day<>day;
   if not found then raise exception 'Refresh queue'; end if;
 else
   select * into strict b from public.queue_boards where business_id=p_shop and service_day=day for update;
   select num into current_num from public.queue_tokens where business_id=p_shop and service_day=day and state='serving';
   select * into first_ticket from public.queue_tokens where business_id=p_shop and service_day=day and state='waiting' order by num limit 1;
   if p_action in ('pause','resume') then
     update public.queue_boards set accepting=p_action='resume',revision=gen_random_uuid() where business_id=p_shop;
   elsif p_action='delay' then
     if p_minutes not between 1 and 60 then raise exception 'Invalid delay'; end if;
     update public.queue_boards set next_at=greatest(now(),next_at)+p_minutes*interval '1 minute' where business_id=p_shop;
     perform public.queue_reflow(p_shop);
   elsif p_action='cancel' then
     update public.queue_tokens set state='cancelled',phone=null,reminder='stopped'
      where business_id=p_shop and service_day=day and num=p_number and state='waiting';
     if not found then raise exception 'Refresh queue';end if;
     perform public.queue_reflow(p_shop);
   elsif (p_action='next' and first_ticket.num=p_number) or
       (p_action='finish' and current_num=p_number and first_ticket.num is null) then
     update public.queue_tokens set state='done',phone=null where business_id=p_shop and service_day=day and state='serving';
     update public.queue_tokens set state='serving',eta=now(),phone=null,reminder=case when reminder='scheduled' then 'stopped' else reminder end
       where business_id=p_shop and service_day=day and num=first_ticket.num;
     update public.queue_boards set next_at=now()+coalesce(first_ticket.duration,0)*interval '1 minute' where business_id=p_shop;
     perform public.queue_reflow(p_shop);
   else raise exception 'Refresh queue';end if;
 end if;
 return public.queue_view(p_shop,null,true);
end $$;

create function public.queue_leave(p_shop uuid,p_key uuid,p_cancel boolean) returns jsonb
language plpgsql security definer set search_path='' as $$
declare day date:=(now() at time zone 'Asia/Kolkata')::date;
begin
 perform 1 from public.queue_boards where business_id=p_shop and service_day=day for update;
 update public.queue_tokens set state=case when p_cancel then 'cancelled' else state end,phone=null,reminder='stopped'
   where business_id=p_shop and service_day=day and lookup_key=p_key and state='waiting';
 if found then
   if p_cancel then perform public.queue_reflow(p_shop);
   else update public.queue_boards set revision=gen_random_uuid() where business_id=p_shop; end if;
 end if;
 return public.queue_view(p_shop,p_key,false);
end $$;
revoke all on function public.queue_manage(uuid,text,int,int,date) from public,anon;
grant execute on function public.queue_manage(uuid,text,int,int,date) to authenticated;
revoke all on function public.queue_view(uuid,uuid,boolean),public.queue_leave(uuid,uuid,boolean),public.queue_join(uuid,uuid,uuid[]) from public;
grant execute on function public.queue_view(uuid,uuid,boolean),public.queue_leave(uuid,uuid,boolean),public.queue_join(uuid,uuid,uuid[]) to anon,authenticated;

-- A signed inbound message binds consent to the sender's own WhatsApp account, not a typed phone.
create function public.queue_inbound(p_sender text,p_phone text,p_code uuid,p_stop boolean,p_time timestamptz)
returns void language plpgsql security definer set search_path='' as $$
declare shop uuid; day date:=(now() at time zone 'Asia/Kolkata')::date;
begin
 if p_phone is null or p_phone !~ '^[1-9][0-9]{7,14}$' then return; end if;
 select business_id into shop from public.queue_senders where phone_id=p_sender and (enabled or p_stop);
 if shop is null then return;end if;
 perform 1 from public.queue_boards where business_id=shop for update;
 if p_stop then
   update public.queue_tokens set phone=null,reminder='stopped' where business_id=shop and sender=p_sender and phone=p_phone;
 else
   update public.queue_tokens set sender=p_sender,phone=p_phone,consent_at=now(),reminder='scheduled'
    where business_id=shop and service_day=day and state='waiting' and consent_code=p_code and reminder='off'
      and p_time between created_at-interval '1 minute' and now()+interval '2 minutes'
      and not exists(select from public.queue_tokens where business_id=shop and service_day=day
        and phone=p_phone and state in ('waiting','serving'));
 end if;
 if found then update public.queue_boards set revision=gen_random_uuid() where business_id=shop;end if;
end $$;

-- A due-list read does not reserve work. Claim immediately before the provider call.
create function public.queue_due() returns table(ticket uuid)
language sql stable security definer set search_path='' as $$
 select t.lookup_key from public.queue_tokens t join public.queue_senders s on s.business_id=t.business_id and s.phone_id=t.sender
 join public.businesses b on b.id=s.business_id
 where t.service_day=(now() at time zone 'Asia/Kolkata')::date and b.is_active and s.enabled
   and t.state='waiting' and t.reminder='scheduled' and t.phone is not null and t.eta<=now()+interval '30 minutes'
   and (t.attempted_at is null or t.attempted_at<now()-interval '50 seconds')
 order by t.eta,t.created_at limit 60;
$$;
create function public.queue_claim(p_ticket uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare t public.queue_tokens;s public.queue_senders;secret text;
begin
 select a.* into t from public.queue_tokens a join public.businesses b on b.id=a.business_id
 where a.lookup_key=p_ticket and a.service_day=(now() at time zone 'Asia/Kolkata')::date and b.is_active
   and a.state='waiting' and a.reminder='scheduled' and a.phone is not null and a.eta<=now()+interval '30 minutes'
   and (a.attempted_at is null or a.attempted_at<now()-interval '50 seconds')
 for update of a skip locked;
 if not found then return null;end if;
 select * into s from public.queue_senders where business_id=t.business_id and phone_id=t.sender and enabled;
 if not found then return null;end if;
 select decrypted_secret into secret from vault.decrypted_secrets where id=s.vault_secret_id;
 if nullif(secret,'') is null then
   update public.queue_tokens set reminder='failed' where lookup_key=p_ticket;
   return null;
 end if;
 update public.queue_tokens set reminder='sending',attempt_id=gen_random_uuid(),attempted_at=now(),attempts=attempts+1
 where lookup_key=p_ticket returning * into t;
 return jsonb_build_object('attempt',t.attempt_id,'token',t.num,'eta',to_char(greatest(now(),t.eta) at time zone 'Asia/Kolkata','HH24:MI'),
 'phone',t.phone,'sender',s.phone_id,'secret',secret,'template',s.template_name,'language',s.language_code);
end $$;

-- Retry only an explicit rate-limit rejection. A timeout is ambiguous and must not cause a duplicate.
create function public.queue_result(p_attempt uuid,p_result text,p_message text)
returns void language plpgsql security definer set search_path='' as $$
declare shop uuid;
begin
 if p_result not in ('accepted','failed','unknown','limited') then raise exception 'Invalid result';end if;
 perform 1 from public.queue_boards b join public.queue_tokens t using(business_id)
   where t.attempt_id=p_attempt for update of b;
 update public.queue_tokens set reminder=case when p_result='limited' then
   case when attempts<3 then 'scheduled' else 'failed' end else p_result end,
   provider_id=p_message
 where attempt_id=p_attempt and reminder='sending' returning business_id into shop;
 if found then update public.queue_boards set revision=gen_random_uuid() where business_id=shop;end if;
end $$;

create function public.queue_delivery(p_sender text,p_message text,p_status text,p_attempt uuid)
returns void language plpgsql security definer set search_path='' as $$
declare shop uuid;
begin
 if p_status not in ('delivered','read','failed') then return; end if;
 perform 1 from public.queue_boards b join public.queue_tokens t using(business_id)
   where t.sender=p_sender and (t.provider_id=p_message or (t.provider_id is null and t.attempt_id=p_attempt)) for update of b;
 update public.queue_tokens set reminder=case when p_status='failed' then 'failed' else 'delivered' end,
   provider_id=p_message
 where sender=p_sender and (provider_id=p_message or (provider_id is null and attempt_id=p_attempt))
  and reminder in ('sending','unknown','accepted') returning business_id into shop;
 if found then update public.queue_boards set revision=gen_random_uuid() where business_id=shop;end if;
end $$;
revoke all on function public.queue_inbound(text,text,uuid,boolean,timestamptz),public.queue_due(),public.queue_claim(uuid),
 public.queue_result(uuid,text,text),public.queue_delivery(text,text,text,uuid) from public,anon,authenticated;
grant execute on function public.queue_inbound(text,text,uuid,boolean,timestamptz),public.queue_due(),public.queue_claim(uuid),
 public.queue_result(uuid,text,text),public.queue_delivery(text,text,text,uuid) to service_role;

-- Configure the URL and dispatcher token in Vault only after the worker is deployed.
create function public.queue_tick() returns void language plpgsql security definer set search_path='' as $$
declare endpoint text; secret text;day date:=(now() at time zone 'Asia/Kolkata')::date;
begin
 update public.queue_tokens set reminder='unknown' where reminder='sending' and attempted_at<now()-interval '2 minutes';
 update public.queue_tokens set phone=null,reminder=case when reminder='scheduled' then 'stopped' else reminder end
    where phone is not null and service_day<day;
 delete from public.queue_tokens where service_day<day-7;
 if not exists(select from public.queue_due()) then return;end if;
 select decrypted_secret into endpoint from vault.decrypted_secrets where name='queue_function_url';
 select decrypted_secret into secret from vault.decrypted_secrets where name='queue_dispatch_secret';
 if endpoint like 'https://%/functions/v1/queue-alerts' and length(secret)>=32 then
  perform net.http_post(url:=endpoint||'?dispatch=1',headers:=jsonb_build_object('Content-Type','application/json','x-queue-secret',secret),
    body:='{}'::jsonb,timeout_milliseconds:=45000);
 end if;
end $$;
revoke all on function public.queue_tick() from public,anon,authenticated;
grant execute on function public.queue_tick() to service_role;
do $$ begin
 if exists(select from pg_extension where extname='pg_cron') and exists(select from pg_extension where extname='pg_net') then
   perform cron.schedule('su-queue-minute','* * * * *','select public.queue_tick()');
 end if;
end $$;
commit;
