begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'imagenes-aifos',
  'imagenes-aifos',
  true,
  10485760,
  array['image/jpeg']
)
on conflict (id) do update
set public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists aifos_image_admin_read on storage.objects;
drop policy if exists aifos_image_admin_insert on storage.objects;
drop policy if exists aifos_image_admin_update on storage.objects;

create policy aifos_image_admin_read on storage.objects
  for select to authenticated
  using (bucket_id = 'imagenes-aifos' and public.is_aifos_admin());

create policy aifos_image_admin_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'imagenes-aifos' and public.is_aifos_admin());

create policy aifos_image_admin_update on storage.objects
  for update to authenticated
  using (bucket_id = 'imagenes-aifos' and public.is_aifos_admin())
  with check (bucket_id = 'imagenes-aifos' and public.is_aifos_admin());

commit;
