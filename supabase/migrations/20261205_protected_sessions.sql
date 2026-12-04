begin;

create table client_auth_private.role_changes (
  user_id uuid primary key references auth.users(id) on delete cascade,
  changed_at timestamptz not null
);
revoke all on client_auth_private.role_changes from public, anon, authenticated;

create function client_auth_private.record_role_change()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into client_auth_private.role_changes values (new.id, clock_timestamp())
  on conflict (user_id) do update set changed_at = excluded.changed_at;
  return new;
end;
$$;
revoke all on function client_auth_private.record_role_change() from public, anon, authenticated;
create trigger storefront_role_change after update of raw_app_meta_data on auth.users
for each row when ((old.raw_app_meta_data ->> 'role') is distinct from (new.raw_app_meta_data ->> 'role'))
execute function client_auth_private.record_role_change();

create function public.has_current_store_session()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from auth.sessions s
    join auth.users u on u.id = s.user_id
    left join client_auth_private.role_changes r on r.user_id = u.id
    where s.id = (auth.jwt() ->> 'session_id')::uuid and s.user_id = auth.uid()
      and (s.not_after is null or s.not_after > now())
      and (r.changed_at is null or s.created_at > r.changed_at)
      and (auth.jwt() -> 'app_metadata' ->> 'role') is not distinct from (u.raw_app_meta_data ->> 'role')
  );
$$;
revoke all on function public.has_current_store_session() from public, anon;
grant execute on function public.has_current_store_session() to authenticated;

do $$
declare
  relation text;
begin
  foreach relation in array array['businesses','sections','items','gallery_offers','analytics_events',
    'client_profiles','business_owner_invitations','orders','order_lines']
  loop
    execute format('create policy current_store_session on public.%I as restrictive for all to authenticated
      using ((select public.has_current_store_session())) with check ((select public.has_current_store_session()))', relation);
  end loop;
end;
$$;

-- These two functions run with owner privileges, so guard their normal entry points explicitly.
alter function public.claim_matching_business() set schema client_auth_private;
alter function public.set_business_owner_invitation(uuid,text) set schema client_auth_private;
revoke all on function client_auth_private.claim_matching_business(),
  client_auth_private.set_business_owner_invitation(uuid,text) from public, anon, authenticated;

create function public.claim_matching_business() returns integer
language plpgsql security definer set search_path = '' as $$
begin
  if not public.has_current_store_session() then raise insufficient_privilege; end if;
  return client_auth_private.claim_matching_business();
end;
$$;
create function public.set_business_owner_invitation(p_business_id uuid, p_email text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.has_current_store_session() then raise insufficient_privilege; end if;
  perform client_auth_private.set_business_owner_invitation(p_business_id, p_email);
end;
$$;
revoke all on function public.claim_matching_business(), public.set_business_owner_invitation(uuid,text) from public, anon;
grant execute on function public.claim_matching_business(), public.set_business_owner_invitation(uuid,text) to authenticated;

commit;
