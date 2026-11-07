-- Partner (pemilik studio): akses baca/ubah terbatas pada studionya sendiri.
-- Semua policy memakai owner_id = auth.uid(); tidak ada grant lintas studio.

create policy "studios: partner baca miliknya"
  on public.studios for select
  to authenticated
  using (owner_id = auth.uid());

create policy "studios: partner ubah miliknya"
  on public.studios for update
  to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

create policy "studio_photos: partner kelola miliknya"
  on public.studio_photos for all
  to authenticated
  using (exists (select 1 from public.studios s where s.id = studio_id and s.owner_id = auth.uid()))
  with check (exists (select 1 from public.studios s where s.id = studio_id and s.owner_id = auth.uid()));

create policy "studio_facilities: partner kelola miliknya"
  on public.studio_facilities for all
  to authenticated
  using (exists (select 1 from public.studios s where s.id = studio_id and s.owner_id = auth.uid()))
  with check (exists (select 1 from public.studios s where s.id = studio_id and s.owner_id = auth.uid()));

create policy "packages: partner kelola miliknya"
  on public.packages for all
  to authenticated
  using (exists (select 1 from public.studios s where s.id = studio_id and s.owner_id = auth.uid()))
  with check (exists (select 1 from public.studios s where s.id = studio_id and s.owner_id = auth.uid()));

create policy "studio_hours: partner kelola miliknya"
  on public.studio_hours for all
  to authenticated
  using (exists (select 1 from public.studios s where s.id = studio_id and s.owner_id = auth.uid()))
  with check (exists (select 1 from public.studios s where s.id = studio_id and s.owner_id = auth.uid()));

-- Booking yang masuk ke studio miliknya
create policy "bookings: partner baca studio miliknya"
  on public.bookings for select
  to authenticated
  using (exists (select 1 from public.studios s where s.id = studio_id and s.owner_id = auth.uid()));

create policy "bookings: partner ubah status"
  on public.bookings for update
  to authenticated
  using (exists (select 1 from public.studios s where s.id = studio_id and s.owner_id = auth.uid()))
  with check (exists (select 1 from public.studios s where s.id = studio_id and s.owner_id = auth.uid()));

-- Trigger pengunci: partner hanya boleh mengubah status; admin bebas; customer seperti semula.
create or replace function public.guard_booking_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  caller_role text;
begin
  select p.role into caller_role from public.profiles p where p.id = auth.uid();

  -- service_role / job internal: tidak ada auth.uid()
  if auth.uid() is null or caller_role = 'admin' then
    new.updated_at := now();
    return new;
  end if;

  if new.user_id <> old.user_id
    or new.studio_id <> old.studio_id
    or new.package_id <> old.package_id
    or new.start_at <> old.start_at
    or new.end_at <> old.end_at
    or new.total_price <> old.total_price then
    raise exception 'Hanya status dan catatan yang dapat diubah' using errcode = '42501';
  end if;

  if caller_role = 'partner' then
    if new.status not in ('confirmed', 'completed', 'cancelled') then
      raise exception 'Status tujuan tidak valid untuk partner' using errcode = '42501';
    end if;
  else
    if new.status <> old.status
      and not (old.status = 'pending' and new.status = 'cancelled') then
      raise exception 'Perubahan status tidak diizinkan' using errcode = '42501';
    end if;
  end if;

  new.updated_at := now();
  return new;
end;
$$;
