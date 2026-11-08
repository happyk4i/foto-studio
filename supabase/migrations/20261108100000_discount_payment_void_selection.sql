-- Diskon pada booking, pembayaran tidak bisa dihapus (audit), dan galeri seleksi klien.

-- ── 1. Diskon ────────────────────────────────────────────────────────────────
alter table public.bookings
  add column if not exists subtotal integer,
  add column if not exists discount_kind text,
  add column if not exists discount_value integer not null default 0,
  add column if not exists discount_amount integer not null default 0,
  add column if not exists discount_note text;

update public.bookings set subtotal = total_price where subtotal is null;
alter table public.bookings alter column subtotal set not null;

alter table public.bookings
  add constraint bookings_subtotal_check check (subtotal >= 0),
  add constraint bookings_discount_value_check check (discount_value >= 0),
  add constraint bookings_discount_kind_check
    check (discount_kind is null or discount_kind in ('percent', 'amount'));

-- Persen/nominal dihitung DB; klien tidak bisa mengarang total.
create or replace function public.apply_booking_discount()
returns trigger
language plpgsql
as $$
begin
  new.discount_amount := case
    when new.discount_kind = 'percent'
      then least(new.subtotal, round(new.subtotal * least(greatest(new.discount_value, 0), 100) / 100.0)::int)
    when new.discount_kind = 'amount'
      then least(new.subtotal, greatest(new.discount_value, 0))
    else 0
  end;

  new.total_price := new.subtotal - new.discount_amount;
  return new;
end;
$$;

create trigger bookings_discount
  before insert or update on public.bookings
  for each row execute function public.apply_booking_discount();

-- ── 2. Pembayaran: gagal = tercatat, bukan dihapus ───────────────────────────
alter table public.payments
  add column if not exists status text not null default 'valid',
  add column if not exists failed_reason text,
  add column if not exists voided_at timestamptz;

alter table public.payments
  add constraint payments_status_check check (status in ('valid', 'failed'));

-- Hitung hanya pembayaran valid.
create or replace function public.guard_payment()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  already integer;
  total integer;
  booking_state text;
begin
  select coalesce(sum(p.amount), 0) into already
  from public.payments p
  where p.booking_id = new.booking_id
    and p.status = 'valid'
    and p.id <> coalesce(new.id, '00000000-0000-0000-0000-000000000000'::uuid);

  select b.total_price, b.status into total, booking_state
  from public.bookings b where b.id = new.booking_id;

  if total is null then
    raise exception 'Booking tidak ditemukan' using errcode = '23503';
  end if;

  if booking_state = 'cancelled' then
    raise exception 'Booking dibatalkan, pembayaran tidak bisa dicatat' using errcode = '23514';
  end if;

  if new.status = 'failed' then
    new.voided_at := coalesce(new.voided_at, now());
    return new;
  end if;

  if already + new.amount > total then
    raise exception 'Total pembayaran (%) melebihi total booking (%)', already + new.amount, total
      using errcode = '23514';
  end if;

  return new;
end;
$$;

-- Delete ditolak di level tabel, bukan hanya disembunyikan di UI.
create or replace function public.block_payment_delete()
returns trigger
language plpgsql
as $$
begin
  raise exception 'Transaksi tidak bisa dihapus. Tandai sebagai gagal.' using errcode = '23514';
end;
$$;

drop trigger if exists payments_no_delete on public.payments;
create trigger payments_no_delete before delete on public.payments
  for each row execute function public.block_payment_delete();

-- Ganti policy "for all" (yang membawa izin delete) dengan select/insert/update saja.
drop policy if exists "payments: admin kelola" on public.payments;
create policy "payments: admin baca" on public.payments
  for select to authenticated using (public.is_admin());
create policy "payments: admin catat" on public.payments
  for insert to authenticated with check (public.is_admin());
create policy "payments: admin ubah" on public.payments
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- ── 3. Galeri seleksi klien (Google Drive, PIN, kuota, kedaluwarsa) ─────────
create extension if not exists pgcrypto with schema extensions;

create table public.client_galleries (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references public.bookings (id) on delete set null,
  code text not null unique
    default 'GS-' || upper(substr(md5(gen_random_uuid()::text), 1, 6)),
  title text not null check (length(btrim(title)) between 2 and 120),
  drive_url text not null,
  drive_folder_id text not null,
  pin_hash text not null,
  quota integer not null default 20 check (quota between 1 and 500),
  expires_on date,
  is_open boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.client_selections (
  id uuid primary key default gen_random_uuid(),
  gallery_id uuid not null references public.client_galleries (id) on delete cascade,
  file_id text not null,
  file_name text,
  note text,
  created_at timestamptz not null default now(),
  unique (gallery_id, file_id)
);

create index client_selections_gallery_idx on public.client_selections (gallery_id);

alter table public.client_galleries enable row level security;
alter table public.client_selections enable row level security;

-- Admin penuh; anon tidak menyentuh tabel sama sekali (semua lewat RPC + PIN).
create policy "client_galleries: admin" on public.client_galleries
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "client_selections: admin" on public.client_selections
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Buka galeri dengan kode + PIN.
create or replace function public.gallery_open(p_code text, p_pin text)
returns table (
  code text,
  title text,
  drive_folder_id text,
  quota integer,
  expires_on date,
  is_open boolean,
  picks jsonb
)
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  g public.client_galleries;
begin
  select * into g
  from public.client_galleries cg
  where upper(cg.code) = upper(btrim(p_code))
    and cg.pin_hash = extensions.crypt(p_pin, cg.pin_hash);

  if g.id is null then
    return;
  end if;

  return query
    select g.code, g.title, g.drive_folder_id, g.quota, g.expires_on, g.is_open,
           coalesce(
             (select jsonb_agg(jsonb_build_object('file_id', s.file_id, 'file_name', s.file_name, 'note', s.note)
                               order by s.created_at)
              from public.client_selections s where s.gallery_id = g.id),
             '[]'::jsonb
           );
end;
$$;

create or replace function public.gallery_check(p_code text, p_pin text)
returns public.client_galleries
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  g public.client_galleries;
begin
  select * into g
  from public.client_galleries cg
  where upper(cg.code) = upper(btrim(p_code))
    and cg.pin_hash = extensions.crypt(p_pin, cg.pin_hash);

  if g.id is null then
    raise exception 'Kode atau PIN salah' using errcode = '28000';
  end if;
  if not g.is_open then
    raise exception 'Galeri sudah ditutup' using errcode = '28000';
  end if;
  if g.expires_on is not null and g.expires_on < current_date then
    raise exception 'Masa akses galeri sudah berakhir' using errcode = '28000';
  end if;

  return g;
end;
$$;

create or replace function public.gallery_pick(
  p_code text,
  p_pin text,
  p_file_id text,
  p_file_name text,
  p_note text default null
)
returns integer
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  g public.client_galleries;
  used integer;
begin
  g := public.gallery_check(p_code, p_pin);

  select count(*) into used from public.client_selections where gallery_id = g.id;

  if not exists (
    select 1 from public.client_selections
    where gallery_id = g.id and file_id = p_file_id
  ) and used >= g.quota then
    raise exception 'Kuota pilihan sudah penuh (%)', g.quota using errcode = '23514';
  end if;

  insert into public.client_selections (gallery_id, file_id, file_name, note)
  values (g.id, p_file_id, p_file_name, p_note)
  on conflict (gallery_id, file_id) do update set note = coalesce(excluded.note, public.client_selections.note);

  select count(*) into used from public.client_selections where gallery_id = g.id;
  return g.quota - used;
end;
$$;

create or replace function public.gallery_unpick(p_code text, p_pin text, p_file_id text)
returns integer
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  g public.client_galleries;
  used integer;
begin
  g := public.gallery_check(p_code, p_pin);

  delete from public.client_selections where gallery_id = g.id and file_id = p_file_id;

  select count(*) into used from public.client_selections where gallery_id = g.id;
  return g.quota - used;
end;
$$;

-- Simpan/ubah galeri dari panel admin (PIN di-hash di sini, tidak pernah disimpan polos).
create or replace function public.admin_gallery_save(
  p_id uuid,
  p_title text,
  p_drive_url text,
  p_drive_folder_id text,
  p_pin text,
  p_quota integer,
  p_expires_on date,
  p_is_open boolean,
  p_booking_code text default null
)
returns text
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  saved public.client_galleries;
  booking uuid;
begin
  if not public.is_admin() then
    raise exception 'Bukan admin' using errcode = '42501';
  end if;

  if p_booking_code is not null and btrim(p_booking_code) <> '' then
    select id into booking from public.bookings where code = upper(btrim(p_booking_code));
  end if;

  if p_id is null then
    if p_pin is null or length(p_pin) < 4 then
      raise exception 'PIN minimal 4 digit' using errcode = '22023';
    end if;

    insert into public.client_galleries
      (title, drive_url, drive_folder_id, pin_hash, quota, expires_on, is_open, booking_id)
    values
      (btrim(p_title), p_drive_url, p_drive_folder_id, extensions.crypt(p_pin, extensions.gen_salt('bf')),
       p_quota, p_expires_on, p_is_open, booking)
    returning * into saved;
  else
    update public.client_galleries set
      title = btrim(p_title),
      drive_url = p_drive_url,
      drive_folder_id = p_drive_folder_id,
      quota = p_quota,
      expires_on = p_expires_on,
      is_open = p_is_open,
      booking_id = booking,
      pin_hash = case
        when p_pin is null or btrim(p_pin) = '' then pin_hash
        else extensions.crypt(p_pin, extensions.gen_salt('bf'))
      end
    where id = p_id
    returning * into saved;
  end if;

  return saved.code;
end;
$$;

revoke all on function public.gallery_open(text, text) from public;
revoke all on function public.gallery_check(text, text) from public;
revoke all on function public.gallery_pick(text, text, text, text, text) from public;
revoke all on function public.gallery_unpick(text, text, text) from public;
revoke all on function public.admin_gallery_save(uuid, text, text, text, text, integer, date, boolean, text) from public;

grant execute on function public.gallery_open(text, text) to anon, authenticated;
grant execute on function public.gallery_pick(text, text, text, text, text) to anon, authenticated;
grant execute on function public.gallery_unpick(text, text, text) to anon, authenticated;
grant execute on function public.admin_gallery_save(uuid, text, text, text, text, integer, date, boolean, text) to authenticated;
