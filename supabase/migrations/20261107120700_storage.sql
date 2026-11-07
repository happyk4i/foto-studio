-- Bucket: avatars (private, folder per user) + studio-photos (public read)
insert into storage.buckets (id, name, public)
values
  ('avatars', 'avatars', false),
  ('studio-photos', 'studio-photos', true)
on conflict (id) do nothing;

-- avatars: hanya pemilik folder {uid}/...
create policy "avatars: upload milik sendiri"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "avatars: baca milik sendiri"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "avatars: perbarui milik sendiri"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "avatars: hapus milik sendiri"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- studio-photos: publik boleh baca (bucket public), unggah hanya staff
create policy "studio-photos: unggah oleh staff"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'studio-photos'
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role in ('partner', 'admin')
    )
  );

create policy "studio-photos: ubah oleh staff"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'studio-photos'
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role in ('partner', 'admin')
    )
  );

create policy "studio-photos: hapus oleh staff"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'studio-photos'
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role in ('partner', 'admin')
    )
  );
