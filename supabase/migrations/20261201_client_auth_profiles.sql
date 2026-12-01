begin;

create schema client_auth_private;
revoke all on schema client_auth_private from public, anon, authenticated;

create table public.client_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text unique check (phone ~ '^\+91[0-9]{10}$'),
  email text unique,
  shop_name text,
  role text not null default 'client' check (role in ('client', 'super_admin')),
  created_at timestamptz not null default now()
);

alter table public.client_profiles enable row level security;
revoke all on public.client_profiles from public, anon, authenticated;
grant select on public.client_profiles to authenticated;
grant update (full_name, shop_name) on public.client_profiles to authenticated;

create policy "Read own client profile" on public.client_profiles
for select to authenticated using ((select auth.uid()) = id);

create policy "Update own client profile fields" on public.client_profiles
for update to authenticated using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create function client_auth_private.normalize_client_phone(p_phone text)
returns text language sql immutable set search_path = ''
as $$
  select case
    when digits ~ '^[0-9]{10}$' then '+91' || digits
    when digits ~ '^91[0-9]{10}$' then '+' || digits
    else null
  end
  from (select regexp_replace(p_phone, '[^0-9]', '', 'g') as digits) as phone;
$$;

-- Record the address on an actual signup confirmation transition. A
-- configuration that auto-confirms signup addresses cannot create this proof.
create table client_auth_private.client_email_proofs (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null
);

alter table client_auth_private.client_email_proofs enable row level security;
revoke all on client_auth_private.client_email_proofs from public, anon, authenticated;

create function client_auth_private.sync_client_profile()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  profile_role text := case when new.raw_app_meta_data ->> 'role' = 'super_admin'
    then 'super_admin' else 'client' end;
  address text := nullif(lower(btrim(new.email)), '');
  profile_phone text;
  initial_confirmation boolean := tg_op = 'INSERT';
begin
  if tg_op = 'UPDATE' then
    initial_confirmation := old.email_confirmed_at is null and new.email_confirmed_at is not null;
    if initial_confirmation and new.confirmation_sent_at is not null and address is not null then
      insert into client_auth_private.client_email_proofs(user_id, email) values (new.id, address)
      on conflict (user_id) do update set email = excluded.email;
    end if;
  end if;

  begin
    insert into public.client_profiles(id, full_name, email, shop_name, role)
    values (
      new.id,
      nullif(left(btrim(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name')), 120), ''),
      address,
      nullif(left(btrim(new.raw_user_meta_data ->> 'shop_name'), 120), ''),
      profile_role
    )
    on conflict (id) do update set email = excluded.email, role = excluded.role;
  exception when unique_violation then
    -- Some identity providers can create separate identities sharing an email.
    -- A duplicate contact must not prevent account creation.
    insert into public.client_profiles(id, role) values (new.id, profile_role)
    on conflict (id) do update set email = null, role = excluded.role;
  end;

  if initial_confirmation and new.email_confirmed_at is not null and address is not null
      and new.raw_app_meta_data ->> 'provider' = 'email' then
    profile_phone := client_auth_private.normalize_client_phone(new.raw_user_meta_data ->> 'phone');
    if profile_phone is not null then
      begin
        update public.client_profiles set phone = profile_phone
        where id = new.id and phone is null and email is not null;
      exception when unique_violation then
        -- The existing alias stays with its original account.
        null;
      end;
    end if;
  end if;

  return new;
end;
$$;

revoke all on function client_auth_private.normalize_client_phone(text), client_auth_private.sync_client_profile() from public, anon, authenticated;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function client_auth_private.sync_client_profile();

create trigger on_auth_user_identity_updated
after update of email, email_confirmed_at, raw_app_meta_data on auth.users
for each row execute function client_auth_private.sync_client_profile();

insert into public.client_profiles(id, full_name, email, shop_name, role)
select id,
  nullif(left(btrim(coalesce(raw_user_meta_data ->> 'full_name', raw_user_meta_data ->> 'name')), 120), ''),
  case when row_number() over (partition by lower(btrim(email)) order by created_at, id) = 1
    then nullif(lower(btrim(email)), '') end,
  nullif(left(btrim(raw_user_meta_data ->> 'shop_name'), 120), ''),
  case when raw_app_meta_data ->> 'role' = 'super_admin' then 'super_admin' else 'client' end
from auth.users;

insert into client_auth_private.client_email_proofs(user_id, email)
select id, lower(btrim(email)) from auth.users
where email_confirmed_at >= confirmation_sent_at
  and email_change_sent_at is null and email is not null and btrim(email) <> '';

commit;
