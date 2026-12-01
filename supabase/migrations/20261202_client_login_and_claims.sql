begin;

create table client_auth_private.client_phone_attempts (
  key text primary key,
  bucket timestamptz not null,
  attempts integer not null
);
alter table client_auth_private.client_phone_attempts enable row level security;
revoke all on client_auth_private.client_phone_attempts from public, anon, authenticated;

create function public.reserve_phone_login_attempt(p_phone text)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare
  normalized text := client_auth_private.normalize_client_phone(p_phone);
  minute_start timestamptz := date_trunc('minute', clock_timestamp());
  hits integer;
begin
  if normalized is null then return false; end if;

  -- Lock the global bucket first and count only requests admitted by the phone bucket.
  insert into client_auth_private.client_phone_attempts as attempts(key, bucket, attempts)
  values ('global', minute_start, 0)
  on conflict (key) do update set bucket = greatest(attempts.bucket, excluded.bucket),
    attempts = case when attempts.bucket >= excluded.bucket then attempts.attempts else 0 end
  where attempts.bucket < excluded.bucket or attempts.attempts < 100
  returning attempts.attempts into hits;
  if not found then return false; end if;

  insert into client_auth_private.client_phone_attempts as attempts(key, bucket, attempts)
  values (encode(sha256(convert_to(normalized, 'UTF8')), 'hex'), minute_start, 1)
  on conflict (key) do update set bucket = greatest(attempts.bucket, excluded.bucket),
    attempts = case when attempts.bucket >= excluded.bucket then attempts.attempts + 1 else 1 end
  where attempts.bucket < excluded.bucket or attempts.attempts < 6;
  if not found then return false; end if;

  update client_auth_private.client_phone_attempts set attempts = hits + 1 where key = 'global';
  if hits = 0 then
    delete from client_auth_private.client_phone_attempts where bucket < minute_start - interval '10 minutes';
  end if;
  return true;
end;
$$;

create function public.get_login_email_by_phone(p_phone text)
returns text language sql stable security definer set search_path = ''
as $$
  select p.email from public.client_profiles p join auth.users u on u.id = p.id
    where p.phone = client_auth_private.normalize_client_phone(p_phone)
      and u.email_confirmed_at is not null and lower(btrim(u.email)) = p.email;
$$;

revoke all on function public.reserve_phone_login_attempt(text), public.get_login_email_by_phone(text)
from public, anon, authenticated;
grant execute on function public.reserve_phone_login_attempt(text), public.get_login_email_by_phone(text) to service_role;

create table public.business_owner_invitations (
  business_id uuid primary key references public.businesses(id) on delete cascade,
  email text not null check (email = lower(btrim(email)) and email ~ '^[^\s@]+@[^\s@]+$'),
  created_at timestamptz not null default now()
);
create index business_owner_invitations_email_idx on public.business_owner_invitations(email);

alter table public.business_owner_invitations enable row level security;
revoke all on public.business_owner_invitations from public, anon, authenticated;
grant select on public.business_owner_invitations to authenticated;

create policy "Agency reads owner invitations" on public.business_owner_invitations
for select to authenticated using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin');

create function public.set_business_owner_invitation(p_business_id uuid, p_email text)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  address text := nullif(lower(btrim(p_email)), '');
begin
  if auth.uid() is null or (auth.jwt() -> 'app_metadata' ->> 'role') is distinct from 'super_admin' then
    raise exception 'Agency access required' using errcode = '42501';
  end if;

  perform 1 from public.businesses where id = p_business_id and owner_user_id is null for update;
  if not found then
    raise exception 'Storefront already has an owner or is unavailable' using errcode = '22023';
  end if;

  if address is null then
    delete from public.business_owner_invitations where business_id = p_business_id;
  else
    insert into public.business_owner_invitations (business_id, email) values (p_business_id, address)
      on conflict (business_id) do update set email = excluded.email, created_at = now();
  end if;
end;
$$;

create function client_auth_private.clear_assigned_owner_invitation()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.owner_user_id is not null then
    delete from public.business_owner_invitations where business_id = new.id;
  end if;
  return new;
end;
$$;

revoke all on function client_auth_private.clear_assigned_owner_invitation() from public, anon, authenticated;

create trigger clear_assigned_owner_invitation
after update of owner_user_id on public.businesses
for each row execute function client_auth_private.clear_assigned_owner_invitation();

create function public.claim_matching_business()
returns integer language plpgsql security definer set search_path = ''
as $$
declare
  user_id uuid := auth.uid();
  address text;
  candidate record;
  claimed integer := 0;
begin
  if user_id is null then return 0; end if;

  select lower(btrim(u.email)) into address
  from auth.users u
  where u.id = user_id and u.email_confirmed_at is not null and (
    exists (select 1 from client_auth_private.client_email_proofs proof
      where proof.user_id = u.id and proof.email = lower(btrim(u.email)))
    or exists (select 1 from auth.identities identity
      where identity.user_id = u.id and identity.provider = 'google'
        and identity.identity_data ->> 'email_verified' = 'true'
        and lower(btrim(identity.identity_data ->> 'email')) = lower(btrim(u.email)))
  );

  if address is null then return 0; end if;

  for candidate in select business_id from public.business_owner_invitations where email = address order by business_id
  loop
    perform 1 from public.businesses where id = candidate.business_id and owner_user_id is null for update;
    if not found then continue; end if;

    delete from public.business_owner_invitations where business_id = candidate.business_id and email = address;
    if not found then continue; end if;

    update public.businesses set owner_user_id = user_id where id = candidate.business_id;
    claimed := claimed + 1;
  end loop;
  return claimed;
end;
$$;

revoke all on function public.claim_matching_business(), public.set_business_owner_invitation(uuid, text)
from public, anon, authenticated;
grant execute on function public.claim_matching_business(), public.set_business_owner_invitation(uuid, text) to authenticated;

commit;
