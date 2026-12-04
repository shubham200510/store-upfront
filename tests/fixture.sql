create role anon;
create role authenticated;
create role service_role;
create schema auth;
grant usage on schema auth to anon, authenticated;
create table auth.users (
  id uuid primary key, email text, raw_user_meta_data jsonb default '{}',
  raw_app_meta_data jsonb default '{}', created_at timestamptz default now(),
  email_confirmed_at timestamptz, confirmation_sent_at timestamptz, email_change_sent_at timestamptz
);
create table auth.sessions (id uuid primary key, user_id uuid, created_at timestamptz default now(), not_after timestamptz);
create table auth.identities (user_id uuid, provider text, identity_data jsonb);
create function auth.jwt() returns jsonb language sql stable as $$
  select nullif(current_setting('request.jwt.claims',true),'')::jsonb
$$;
create function auth.uid() returns uuid language sql stable as $$
  select (auth.jwt()->>'sub')::uuid
$$;
