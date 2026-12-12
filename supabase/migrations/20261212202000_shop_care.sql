begin;

-- A shop chooses a counter reward before enrolling its first member.
create table public.care_settings(
 business_id uuid primary key references public.businesses on delete cascade,
 receptionist boolean not null default false,
 earning boolean not null default false,
 goal integer not null default 5 check(goal between 2 and 50),
 reward text not null default '' check(length(reward)<=80 and (not earning or length(trim(reward))>0))
);
create table public.stamp_cards(
 business_id uuid references public.businesses on delete cascade,
 customer_id uuid references public.customers on delete cascade,
 stamps integer not null default 0 check(stamps>=0),
 redeemed integer not null default 0,
 enrolled_at timestamptz not null default now(),
 active boolean not null default true,
 primary key(business_id,customer_id)
);
create table public.stamp_events(
 business_id uuid,customer_id uuid,event_id uuid,
 kind text check(kind in ('earn','redeem')), delta integer not null,
 created_at timestamptz not null default now(),
 primary key(business_id,kind,event_id),
 foreign key(business_id,customer_id) references public.stamp_cards on delete cascade
);
create table public.care_inbox(
 business_id uuid references public.businesses on delete cascade,
 message_id text not null,
 phone text not null,
 created_at timestamptz not null default clock_timestamp(),
 state text not null default 'claimed' check(state in ('claimed','sent','help','closed','failed')),
 primary key(business_id,message_id)
);
create index care_by_number on public.care_inbox(business_id,phone,created_at desc);
create index care_by_time on public.care_inbox(business_id,created_at desc);
alter table public.care_settings enable row level security;
alter table public.stamp_cards enable row level security;
alter table public.stamp_events enable row level security;
alter table public.care_inbox enable row level security;
revoke all on public.care_settings,public.stamp_cards,public.stamp_events,public.care_inbox from public,anon,authenticated;
grant select on public.care_settings,public.stamp_cards,public.care_inbox to authenticated;
create policy care_owner on public.care_settings for select to authenticated using(public.is_business_owner(business_id));
create policy cards_owner on public.stamp_cards for select to authenticated using(public.is_business_owner(business_id));
create policy inbox_owner on public.care_inbox for select to authenticated using(public.is_business_owner(business_id));
do $$ begin
 if exists(select from pg_publication where pubname='supabase_realtime') then
  alter publication supabase_realtime add table public.stamp_cards,public.care_inbox,public.care_settings;
 end if;
end $$;

create function public.manage_care(p_shop uuid,p_action text,p_data jsonb) returns void
language plpgsql security definer set search_path='' as $$
declare cfg public.care_settings; cid uuid; rid uuid;
begin
 if auth.uid() is null or not public.is_business_owner(p_shop) then raise insufficient_privilege; end if;
 insert into public.care_settings(business_id) values(p_shop) on conflict do nothing;
 select * into strict cfg from public.care_settings where business_id=p_shop for update;
 if p_action='configure' then
  if (cfg.goal is distinct from (p_data->>'goal')::integer or cfg.reward is distinct from trim(p_data->>'reward'))
   and exists(select from public.stamp_cards where business_id=p_shop) then
    raise exception 'Existing members keep their promised reward'; end if;
  if (p_data->>'receptionist')::boolean and not exists(
    select from public.queue_senders s join vault.decrypted_secrets v on s.vault_secret_id=v.id
    where s.business_id=p_shop and s.enabled and length(v.decrypted_secret)>0)
    then raise exception 'Connect WhatsApp Business first';end if;
  update public.care_settings set goal=(p_data->>'goal')::integer,reward=trim(p_data->>'reward'),
   earning=(p_data->>'earning')::boolean,receptionist=(p_data->>'receptionist')::boolean where business_id=p_shop;
  return;
 elsif p_action='resolve' then
  update public.care_inbox set state='closed' where business_id=p_shop and message_id=p_data->>'id' and state in ('help','failed');
  return;
 end if;
 cid:=(p_data->>'customer')::uuid;
 if not exists(select from public.customers where id=cid and business_id=p_shop) then raise insufficient_privilege;end if;
 if p_action='join' and cfg.earning and p_data->>'consent'='true' then
  insert into public.stamp_cards(business_id,customer_id) values(p_shop,cid)
    on conflict(business_id,customer_id) do update set active=true,enrolled_at=now() where not stamp_cards.active;
 elsif p_action='leave' then
  update public.stamp_cards set active=false where business_id=p_shop and customer_id=cid;
 elsif p_action='redeem' then
  rid:=(p_data->>'request')::uuid;
  insert into public.stamp_events values(p_shop,cid,rid,'redeem',-cfg.goal,now()) on conflict do nothing;
  if not found then return; end if;
  update public.stamp_cards set stamps=stamps-cfg.goal,redeemed=redeemed+1
    where business_id=p_shop and customer_id=cid and stamps>=cfg.goal and redeemed=(p_data->>'expected')::integer;
  if not found then raise exception 'Refresh the reward balance'; end if;
 else raise exception 'Unavailable action'; end if;
end $$;
revoke all on function public.manage_care(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.manage_care(uuid,text,jsonb) to authenticated;

create function public.stamp_completed() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.customer_id is null or new.grand_total<=0 or
   (to_jsonb(new)->>'payment_method'='upi' and to_jsonb(new)->>'received_at' is null) then return new;end if;
 perform 1 from public.stamp_cards c join public.care_settings s using(business_id)
  where c.business_id=new.business_id and c.customer_id=new.customer_id and c.active and s.earning for update of c;
 if found then
  insert into public.stamp_events values(new.business_id,new.customer_id,new.id,'earn',1,now()) on conflict do nothing;
  if found then update public.stamp_cards set stamps=stamps+1 where business_id=new.business_id and customer_id=new.customer_id;end if;
 end if;
 return new;
end $$;
revoke all on function public.stamp_completed() from public,anon,authenticated;
create trigger completed_stamp after update on public.orders for each row
 when (new.status='completed' and (old.status<>'completed' or
 (to_jsonb(old)->>'received_at' is null and to_jsonb(new)->>'received_at' is not null)))
 execute function public.stamp_completed();

-- Obtain the sender and current public facts only from a verified phone ID.
create function public.care_claim(p_sender text,p_phone text,p_id text,p_time timestamptz) returns jsonb
language plpgsql security definer set search_path='' as $$
declare shop uuid; token text; b public.businesses; cfg public.care_settings; items jsonb; balance integer;
begin
 if p_time is null or p_time not between now()-interval '15 minutes' and now()+interval '1 minute'
   or coalesce(p_phone,'') !~ '^[1-9][0-9]{7,14}$' or coalesce(length(p_id),0) not between 1 and 256 then return null;end if;
 select s.business_id,v.decrypted_secret into shop,token from public.queue_senders s
  join vault.decrypted_secrets v on v.id=s.vault_secret_id where s.phone_id=p_sender and s.enabled;
 if shop is null or nullif(token,'') is null then return null;end if;
 select * into cfg from public.care_settings where business_id=shop and receptionist for update;
 if not found then return null;end if;
 select * into b from public.businesses where id=shop and is_active;
 if not found then return null;end if;
 if exists(select from public.care_inbox where business_id=shop and phone=p_phone and state in ('help','failed')
     and created_at>now()-interval '24 hours')
  or (select count(*) from public.care_inbox where business_id=shop and phone=p_phone and created_at>now()-interval '1 minute')>=6
  or (select count(*) from public.care_inbox where business_id=shop and created_at>now()-interval '1 minute')>=120 then return null;end if;
 insert into public.care_inbox(business_id,message_id,phone) values(shop,p_id,p_phone) on conflict do nothing;
 if not found then return null;end if;
 select jsonb_agg(x) into items from (
  select left(i.name,100) as name,i.price,i.in_stock as available,i.unit_label as unit,
   jsonb_array_length(case when jsonb_typeof(i.metadata->'variants')='array' then i.metadata->'variants' else '[]'::jsonb end)>0 as variants
  from public.items i join public.sections s on s.id=i.section_id and s.business_id=shop and s.is_active
  where i.business_id=shop order by i.sort_order,i.id limit 250
 ) x;
 select sc.stamps into balance from public.stamp_cards sc join public.customers c
  on c.business_id=shop and c.id=sc.customer_id and c.phone='+'||p_phone
  where sc.business_id=shop and sc.active;
 return jsonb_build_object('shop',shop,'secret',token,'name',b.name,'slug',b.slug,'address',concat_ws(', ',b.address,b.city),
  'call',b.phone,'hours',b.timings->'hours','items',coalesce(items,'[]'::jsonb),'balance',balance,
  'goal',cfg.goal,'reward',cfg.reward,'earning',cfg.earning,'category',b.category);
end $$;
create function public.care_result(p_shop uuid,p_id text,p_state text) returns void
language sql security definer set search_path='' as $$
 update public.care_inbox set state=p_state where business_id=p_shop and message_id=p_id and state='claimed'
 and p_state in ('help','sent','failed');
$$;
revoke all on function public.care_claim(text,text,text,timestamptz), public.care_result(uuid,text,text) from public,anon,authenticated;
grant execute on function public.care_claim(text,text,text,timestamptz), public.care_result(uuid,text,text) to service_role;
create function public.care_cleanup() returns void language sql security definer set search_path='' as $$
 delete from public.care_inbox where created_at<now()-interval '24 hours';
$$;
revoke all on function public.care_cleanup() from public,anon,authenticated;
grant execute on function public.care_cleanup() to service_role;
do $$ begin
 if exists(select from pg_extension where extname='pg_cron') then
  perform cron.schedule('su-care-cleanup','15 * * * *','select public.care_cleanup()');
 end if;
end $$;
commit;
