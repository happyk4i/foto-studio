-- Admin: akses lintas studio (sebelumnya hanya owner-scoped).
create policy "studios: admin kelola semua"
  on public.studios for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "studio_photos: admin kelola semua"
  on public.studio_photos for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "packages: admin kelola semua"
  on public.packages for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "studio_facilities: admin kelola semua"
  on public.studio_facilities for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "bookings: admin kelola semua"
  on public.bookings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "reviews: admin kelola semua"
  on public.reviews for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "profiles: admin baca semua"
  on public.profiles for select to authenticated
  using (public.is_admin());

create policy "profiles: admin ubah role"
  on public.profiles for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
