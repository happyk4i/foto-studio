-- Tabel referensi katalog
create table public.session_types (
  slug text primary key,
  label text not null,
  description text,
  image_url text,
  sort_order int not null default 0
);

create table public.facilities (
  slug text primary key,
  label text not null
);

alter table public.session_types enable row level security;
alter table public.facilities enable row level security;

create policy "session_types: baca publik"
  on public.session_types for select
  to anon, authenticated
  using (true);

create policy "facilities: baca publik"
  on public.facilities for select
  to anon, authenticated
  using (true);
