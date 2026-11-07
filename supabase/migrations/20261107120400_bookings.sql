-- Booking sesi: satu baris = satu slot studio
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  code text not null unique
    default 'BK-' || to_char(now(), 'YYMMDD') || '-' || upper(substr(md5(gen_random_uuid()::text), 1, 6)),
  user_id uuid not null references public.profiles (id) on delete cascade,
  studio_id uuid not null references public.studios (id) on delete restrict,
  package_id uuid not null references public.packages (id) on delete restrict,
  start_at timestamptz not null,
  end_at timestamptz not null,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'completed', 'cancelled')),
  total_price integer not null check (total_price >= 0),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint bookings_range_valid check (end_at > start_at)
);

create index bookings_user_idx on public.bookings (user_id, start_at desc);
create index bookings_studio_idx on public.bookings (studio_id, start_at);
create index bookings_start_idx on public.bookings (start_at);

-- Slot bentrok ditolak di level database, bukan di app
alter table public.bookings
  add constraint bookings_no_overlap
  exclude using gist (
    studio_id with =,
    tstzrange(start_at, end_at) with &&
  ) where (status in ('pending', 'confirmed'));

alter table public.bookings enable row level security;

create policy "bookings: baca milik sendiri"
  on public.bookings for select
  to authenticated
  using (user_id = auth.uid());

create policy "bookings: buat untuk diri sendiri"
  on public.bookings for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and status = 'pending'
    and start_at > now()
  );

create policy "bookings: ubah milik sendiri"
  on public.bookings for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create trigger bookings_set_updated_at
  before update on public.bookings
  for each row execute function public.set_updated_at();

-- Customer hanya boleh membatalkan booking miliknya; field lain dikunci
create or replace function public.guard_booking_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  caller_is_staff boolean;
begin
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('partner', 'admin')
  ) into caller_is_staff;

  if not caller_is_staff and auth.uid() is not null then
    if new.user_id <> old.user_id
      or new.studio_id <> old.studio_id
      or new.package_id <> old.package_id
      or new.start_at <> old.start_at
      or new.end_at <> old.end_at
      or new.total_price <> old.total_price then
      raise exception 'Hanya status dan catatan yang dapat diubah' using errcode = '42501';
    end if;

    if new.status <> old.status
      and not (old.status = 'pending' and new.status = 'cancelled') then
      raise exception 'Perubahan status tidak diizinkan' using errcode = '42501';
    end if;
  end if;

  new.updated_at := now();
  return new;
end;
$$;

create trigger bookings_guard_update
  before update on public.bookings
  for each row execute function public.guard_booking_update();
