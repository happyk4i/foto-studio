-- Pencatatan transaksi: satu baris = satu pembayaran masuk (DP, pelunasan, tambahan).
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  amount integer not null check (amount > 0),
  method text not null check (method in ('transfer', 'qris', 'tunai', 'edc')),
  paid_at timestamptz not null default now(),
  note text,
  recorded_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create index payments_booking_idx on public.payments (booking_id);
create index payments_paid_at_idx on public.payments (paid_at desc);

alter table public.payments enable row level security;

create policy "payments: admin kelola semua"
  on public.payments for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "payments: customer baca miliknya"
  on public.payments for select to authenticated
  using (
    exists (
      select 1 from public.bookings b
      where b.id = booking_id and b.user_id = auth.uid()
    )
  );

create policy "payments: partner baca studio miliknya"
  on public.payments for select to authenticated
  using (
    exists (
      select 1
      from public.bookings b
      join public.studios s on s.id = b.studio_id
      where b.id = booking_id and s.owner_id = auth.uid()
    )
  );

-- Kelebihan bayar ditolak database, bukan cuma divalidasi di app.
create or replace function public.guard_payment_amount()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  total_paid integer;
  booking_total integer;
begin
  select coalesce(sum(p.amount), 0) into total_paid
  from public.payments p
  where p.booking_id = new.booking_id and p.id <> coalesce(new.id, '00000000-0000-0000-0000-000000000000'::uuid);

  select b.total_price into booking_total from public.bookings b where b.id = new.booking_id;

  if booking_total is null then
    raise exception 'Booking tidak ditemukan' using errcode = '23503';
  end if;

  if total_paid + new.amount > booking_total then
    raise exception 'Total pembayaran (%) melebihi harga booking (%)', total_paid + new.amount, booking_total
      using errcode = '23514';
  end if;

  return new;
end;
$$;

create trigger payments_guard_amount
  before insert or update on public.payments
  for each row execute function public.guard_payment_amount();

-- Booking yang dibatalkan tidak menerima pembayaran baru.
create or replace function public.guard_payment_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (
    select 1 from public.bookings b
    where b.id = new.booking_id and b.status = 'cancelled'
  ) then
    raise exception 'Booking sudah dibatalkan, pembayaran tidak bisa dicatat'
      using errcode = '23514';
  end if;
  return new;
end;
$$;

create trigger payments_guard_status
  before insert on public.payments
  for each row execute function public.guard_payment_status();
