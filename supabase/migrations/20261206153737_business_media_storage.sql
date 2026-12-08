begin;

-- Public bucket for storefront photos. Anyone can view a photo through its public URL, but only the
-- business's owner or an agency administrator can add or remove files in that business's folder.
-- Objects are stored as <business_id>/<file>; the policies below check that first path segment.
-- Always write objects.name: a bare "name" inside the subquery would mean businesses.name.
--
-- Local and CI databases may run without the Storage service. The block does nothing there, so
-- the migration stays safe to apply everywhere.
do $migration$
begin
  if to_regclass('storage.buckets') is null or to_regclass('storage.objects') is null then
    raise notice 'Supabase Storage is not installed; skipping the business-media bucket.';
    return;
  end if;

  insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('business-media', 'business-media', true, 2097152, array['image/webp', 'image/jpeg', 'image/png'])
  on conflict (id) do update set
    public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

  drop policy if exists "Owners add business media" on storage.objects;
  drop policy if exists "Owners read business media" on storage.objects;
  drop policy if exists "Owners delete business media" on storage.objects;

  create policy "Owners add business media" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'business-media'
    and array_length(storage.foldername(objects.name), 1) = 1
    and exists (
      select 1 from public.businesses b
      where b.id::text = (storage.foldername(objects.name))[1]
        and (b.owner_user_id = (select auth.uid())
          or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin')
    )
  );

  create policy "Owners read business media" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'business-media'
    and exists (
      select 1 from public.businesses b
      where b.id::text = (storage.foldername(objects.name))[1]
        and (b.owner_user_id = (select auth.uid())
          or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin')
    )
  );

  create policy "Owners delete business media" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'business-media'
    and exists (
      select 1 from public.businesses b
      where b.id::text = (storage.foldername(objects.name))[1]
        and (b.owner_user_id = (select auth.uid())
          or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin')
    )
  );
end
$migration$;

commit;
;
