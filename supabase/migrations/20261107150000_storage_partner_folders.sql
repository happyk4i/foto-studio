-- Perbaikan: objek foto harus terikat ke studio pemiliknya, dan staff perlu policy
-- SELECT agar storage.objects bisa dihapus (Supabase: DELETE butuh SELECT untuk locate row).
drop policy if exists "studio-photos: unggah oleh staff" on storage.objects;
drop policy if exists "studio-photos: ubah oleh staff" on storage.objects;
drop policy if exists "studio-photos: hapus oleh staff" on storage.objects;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin');
$$;

create or replace function public.owns_studio_folder(folder text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.studios s
    where s.id::text = folder and s.owner_id = auth.uid()
  );
$$;

create policy "studio-photos: baca objek oleh staff"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'studio-photos'
    and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('partner', 'admin'))
  );

create policy "studio-photos: unggah ke studio sendiri"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'studio-photos'
    and (public.is_admin() or public.owns_studio_folder((storage.foldername(name))[1]))
  );

create policy "studio-photos: hapus milik studio sendiri"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'studio-photos'
    and (public.is_admin() or public.owns_studio_folder((storage.foldername(name))[1]))
  );
