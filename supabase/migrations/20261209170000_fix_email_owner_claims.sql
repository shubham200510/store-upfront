begin;

-- Some confirmed email/password users did not get a private proof row,
-- so assigned storefronts stayed on the activation request screen.
-- This migration backfills proof rows and keeps future confirmed email users claimable.

insert into client_auth_private.client_email_proofs(user_id, email)
select u.id, lower(btrim(u.email))
from auth.users u
where u.email_confirmed_at is not null
  and u.email is not null
  and btrim(u.email) <> ''
  and coalesce(u.raw_app_meta_data ->> 'provider', 'email') = 'email'
on conflict (user_id) do update set email = excluded.email;

create or replace function client_auth_private.sync_client_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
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
  end if;

  -- Any confirmed email/password account can claim a matching invitation.
  -- The proof table is private and only this trigger/function can write to it.
  if new.email_confirmed_at is not null
      and address is not null
      and coalesce(new.raw_app_meta_data ->> 'provider', 'email') = 'email' then
    insert into client_auth_private.client_email_proofs(user_id, email)
    values (new.id, address)
    on conflict (user_id) do update set email = excluded.email;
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
    insert into public.client_profiles(id, role)
    values (new.id, profile_role)
    on conflict (id) do update set email = null, role = excluded.role;
  end;

  if initial_confirmation and new.email_confirmed_at is not null and address is not null
      and coalesce(new.raw_app_meta_data ->> 'provider', 'email') = 'email' then
    profile_phone := client_auth_private.normalize_client_phone(new.raw_user_meta_data ->> 'phone');

    if profile_phone is not null then
      update public.client_profiles
      set phone = profile_phone
      where id = new.id and (phone is null or phone = profile_phone);
    end if;
  end if;

  return new;
end;
$$;

create or replace function public.claim_matching_business()
returns integer
language plpgsql
security definer
set search_path = ''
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
  where u.id = user_id
    and u.email_confirmed_at is not null
    and (
      exists (
        select 1
        from client_auth_private.client_email_proofs proof
        where proof.user_id = u.id
          and proof.email = lower(btrim(u.email))
      )
      or exists (
        select 1
        from auth.identities identity
        where identity.user_id = u.id
          and identity.provider = 'google'
          and identity.identity_data ->> 'email_verified' = 'true'
          and lower(btrim(identity.identity_data ->> 'email')) = lower(btrim(u.email))
      )
    );

  if address is null then return 0; end if;

  for candidate in
    select business_id
    from public.business_owner_invitations
    where email = address
    order by business_id
  loop
    perform 1
    from public.businesses
    where id = candidate.business_id
      and owner_user_id is null
    for update;

    if not found then continue; end if;

    delete from public.business_owner_invitations
    where business_id = candidate.business_id
      and email = address;

    if not found then continue; end if;

    update public.businesses
    set owner_user_id = user_id
    where id = candidate.business_id;

    claimed := claimed + 1;
  end loop;

  return claimed;
end;
$$;

commit;