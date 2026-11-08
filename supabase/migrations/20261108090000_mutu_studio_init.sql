-- ─────────────────────────────────────────────────────────────────────────────
-- Mutu Studio — skema baru untuk SATU studio (menggantikan marketplace "Studioin")
-- Tabel lama dibuang total; riwayatnya tetap ada di git (tag: marketplace-v1).
-- ─────────────────────────────────────────────────────────────────────────────
drop table if exists public.payments cascade;
drop table if exists public.bookings cascade;
drop table if exists public.reviews cascade;
drop table if exists public.studio_photos cascade;
drop table if exists public.studio_facilities cascade;
drop table if exists public.studio_hours cascade;
drop table if exists public.packages cascade;
drop table if exists public.studios cascade;
drop table if exists public.profiles cascade;
drop table if exists public.session_types cascade;
drop table if exists public.facilities cascade;
drop table if exists public.faqs cascade;

drop function if exists public.studio_reviews(uuid);
drop function if exists public.refresh_studio_rating() cascade;
drop function if exists public.guard_booking_update() cascade;
drop function if exists public.owns_studio_folder(text) cascade;
drop function if exists public.is_admin() cascade;
drop function if exists public.handle_new_user() cascade;

-- Bucket lama (studio-photos, avatars) sengaja dibiarkan: Supabase memblokir
-- penghapusan langsung lewat tabel storage.objects. Tidak dipakai lagi oleh aplikasi.

create extension if not exists pgcrypto;
create extension if not exists btree_gist;

-- ── Admin: satu atau beberapa akun yang boleh mengelola studio ────────────────
create table public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

create policy "admin_users: baca sendiri"
  on public.admin_users for select to authenticated
  using (user_id = auth.uid());

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_users a where a.user_id = auth.uid());
$$;

-- ── Identitas studio (satu baris) ────────────────────────────────────────────
create table public.settings (
  id int primary key default 1 check (id = 1),
  name text not null,
  tagline text,
  city text not null,
  address text not null,
  phone text not null,
  instagram text,
  hours jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- ── Layanan ──────────────────────────────────────────────────────────────────
create table public.services (
  slug text primary key,
  name text not null,
  description text,
  sort_order int not null default 0
);

-- ── Paket ────────────────────────────────────────────────────────────────────
create table public.packages (
  id uuid primary key default gen_random_uuid(),
  service_slug text not null references public.services (slug) on delete cascade,
  name text not null,
  duration_minutes int not null check (duration_minutes between 30 and 600),
  price integer not null check (price >= 0),
  includes text[] not null default '{}',
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index packages_service_idx on public.packages (service_slug, sort_order);

-- ── Add-on: bingkai, cetak foto, dll ─────────────────────────────────────────
create table public.addons (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price integer not null check (price >= 0),
  unit text not null default 'pcs',
  is_active boolean not null default true,
  sort_order int not null default 0
);

-- ── Galeri ───────────────────────────────────────────────────────────────────
create table public.gallery (
  id uuid primary key default gen_random_uuid(),
  url text not null,
  category text not null default 'studio',
  alt text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ── Blokir jadwal (libur / maintenance) ──────────────────────────────────────
create table public.blackouts (
  id uuid primary key default gen_random_uuid(),
  start_at timestamptz not null,
  end_at timestamptz not null,
  reason text,
  constraint blackouts_range_valid check (end_at > start_at)
);

-- ── Booking (guest: nama + WhatsApp) ─────────────────────────────────────────
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  code text not null unique
    default 'MS-' || to_char(now(), 'YYMMDD') || '-' || upper(substr(md5(gen_random_uuid()::text), 1, 5)),
  customer_name text not null check (length(btrim(customer_name)) between 2 and 80),
  customer_phone text not null check (customer_phone ~ '^[0-9+\-() ]{8,20}$'),
  service_slug text not null references public.services (slug),
  package_id uuid references public.packages (id) on delete set null,
  items jsonb not null default '[]'::jsonb,
  start_at timestamptz not null,
  end_at timestamptz not null,
  total_price integer not null check (total_price >= 0),
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'completed', 'cancelled')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint bookings_range_valid check (end_at > start_at),
  constraint bookings_no_overlap exclude using gist (
    tstzrange(start_at, end_at) with &&
  ) where (status in ('pending', 'confirmed'))
);

create index bookings_start_idx on public.bookings (start_at desc);
create index bookings_status_idx on public.bookings (status);

-- ── Pembayaran (DP / pelunasan / add-on) ─────────────────────────────────────
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  amount integer not null check (amount > 0),
  method text not null check (method in ('transfer', 'qris', 'tunai', 'edc')),
  paid_at timestamptz not null default now(),
  note text,
  created_at timestamptz not null default now()
);

create index payments_booking_idx on public.payments (booking_id);
create index payments_paid_at_idx on public.payments (paid_at desc);

-- ── Trigger: updated_at, guard pembayaran ────────────────────────────────────
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger bookings_touch before update on public.bookings
  for each row execute function public.touch_updated_at();

create trigger settings_touch before update on public.settings
  for each row execute function public.touch_updated_at();

create or replace function public.guard_payment()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  already integer;
  total integer;
  booking_status text;
begin
  select coalesce(sum(p.amount), 0) into already
  from public.payments p
  where p.booking_id = new.booking_id
    and p.id <> coalesce(new.id, '00000000-0000-0000-0000-000000000000'::uuid);

  select b.total_price, b.status into total, booking_status
  from public.bookings b where b.id = new.booking_id;

  if total is null then
    raise exception 'Booking tidak ditemukan' using errcode = '23503';
  end if;

  if booking_status = 'cancelled' then
    raise exception 'Booking dibatalkan, pembayaran tidak bisa dicatat' using errcode = '23514';
  end if;

  if already + new.amount > total then
    raise exception 'Total pembayaran (%) melebihi total booking (%)', already + new.amount, total
      using errcode = '23514';
  end if;

  return new;
end;
$$;

create trigger payments_guard
  before insert or update on public.payments
  for each row execute function public.guard_payment();

-- ── RLS ──────────────────────────────────────────────────────────────────────
alter table public.settings enable row level security;
alter table public.services enable row level security;
alter table public.packages enable row level security;
alter table public.addons enable row level security;
alter table public.gallery enable row level security;
alter table public.blackouts enable row level security;
alter table public.bookings enable row level security;
alter table public.payments enable row level security;

-- Publik: hanya baca konten yang tayang
create policy "settings: baca publik" on public.settings for select to anon, authenticated using (true);
create policy "services: baca publik" on public.services for select to anon, authenticated using (true);
create policy "gallery: baca publik" on public.gallery for select to anon, authenticated using (true);
create policy "blackouts: baca publik" on public.blackouts for select to anon, authenticated using (true);
create policy "packages: baca aktif" on public.packages for select to anon, authenticated
  using (is_active or public.is_admin());
create policy "addons: baca aktif" on public.addons for select to anon, authenticated
  using (is_active or public.is_admin());

-- Guest boleh MENGIRIM booking (hanya pending), tidak boleh membaca daftar
create policy "bookings: kirim booking baru" on public.bookings for insert to anon, authenticated
  with check (status = 'pending');

-- Admin: penuh
create policy "settings: admin kelola" on public.settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "services: admin kelola" on public.services for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "packages: admin kelola" on public.packages for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "addons: admin kelola" on public.addons for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "gallery: admin kelola" on public.gallery for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "blackouts: admin kelola" on public.blackouts for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "bookings: admin kelola" on public.bookings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "payments: admin kelola" on public.payments for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ── Cek status booking tanpa login (tanpa membuka tabelnya) ──────────────────
create or replace function public.booking_status(p_code text)
returns table (
  code text,
  customer_name text,
  service_slug text,
  items jsonb,
  start_at timestamptz,
  end_at timestamptz,
  status text,
  total_price integer,
  paid integer
)
language sql
stable
security definer
set search_path = public
as $$
  select b.code, b.customer_name, b.service_slug, b.items, b.start_at, b.end_at, b.status, b.total_price,
         coalesce((select sum(p.amount) from public.payments p where p.booking_id = b.id), 0)::int as paid
  from public.bookings b
  where upper(b.code) = upper(btrim(p_code))
  limit 1;
$$;

grant execute on function public.booking_status(text) to anon, authenticated;

-- ── Storage bucket galeri ────────────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('gallery', 'gallery', true, 8 * 1024 * 1024, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = true,
    file_size_limit = 8 * 1024 * 1024,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

create policy "gallery: baca objek publik" on storage.objects for select to anon, authenticated
  using (bucket_id = 'gallery');
create policy "gallery: admin unggah" on storage.objects for insert to authenticated
  with check (bucket_id = 'gallery' and public.is_admin());
create policy "gallery: admin hapus" on storage.objects for delete to authenticated
  using (bucket_id = 'gallery' and public.is_admin());

-- ── Data awal ────────────────────────────────────────────────────────────────
insert into public.settings (id, name, tagline, city, address, phone, instagram, hours)
values (
  1,
  'Mutu Studio',
  'Studio foto untuk momen yang ingin diingat',
  'Metro, Lampung',
  'Jl. Contoh No. 00, Metro, Lampung',
  '087715569281',
  '@mutustudio',
  '[{"day":"Senin","open":"10.00","close":"20.00"},
    {"day":"Selasa","open":"10.00","close":"20.00"},
    {"day":"Rabu","open":"10.00","close":"20.00"},
    {"day":"Kamis","open":"10.00","close":"20.00"},
    {"day":"Jumat","open":"10.00","close":"20.00"},
    {"day":"Sabtu","open":"10.00","close":"20.00"},
    {"day":"Minggu","open":"-","close":"-","closed":true}]'::jsonb
);

insert into public.services (slug, name, description, sort_order) values
  ('prewedding', 'Prewedding', 'Sesi pasangan sebelum hari besar, indoor studio atau outdoor sekitar.', 1),
  ('wisuda', 'Wisuda', 'Foto wisuda sendiri, bersama keluarga, atau satu angkatan.', 2),
  ('keluarga', 'Keluarga', 'Sesi keluarga, anak, ulang tahun, dan momen kumpul.', 3),
  ('produk', 'Produk', 'Foto produk untuk katalog online shop dan UMKM.', 4);

insert into public.packages (service_slug, name, duration_minutes, price, includes, sort_order) values
  ('prewedding', 'Prewedding 2 jam', 120, 750000, array['Fotografer', '2 set dekorasi', '20 foto edit', 'Semua file mentah'], 1),
  ('prewedding', 'Prewedding 4 jam', 240, 1250000, array['Fotografer', '3 set dekorasi', '40 foto edit', 'Semua file mentah', 'Ruang makeup'], 2),
  ('wisuda', 'Wisuda 1 jam', 60, 350000, array['Fotografer', '10 foto edit', 'Semua file mentah'], 1),
  ('wisuda', 'Wisuda keluarga', 90, 500000, array['Fotografer', '15 foto edit', 'Boleh keluarga ikut foto'], 2),
  ('keluarga', 'Keluarga 1 jam', 60, 400000, array['Fotografer', '12 foto edit', '1 set dekorasi'], 1),
  ('produk', 'Produk 1 jam', 60, 250000, array['Fotografer', '15 foto edit', 'Background polos'], 1);

insert into public.addons (name, price, unit, sort_order) values
  ('Cetak foto 10R', 35000, 'lembar', 1),
  ('Bingkai 10R', 75000, 'buah', 2),
  ('Album kolase 20 halaman', 250000, 'buku', 3);
