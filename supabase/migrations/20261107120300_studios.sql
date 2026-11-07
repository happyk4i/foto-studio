-- Katalog studio + anak-anaknya
create table public.studios (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  city text not null,
  address text,
  description text,
  session_type text not null references public.session_types (slug) on update cascade,
  price_from integer not null check (price_from >= 0),
  cover_url text,
  status text not null default 'published' check (status in ('draft', 'published', 'archived')),
  owner_id uuid references public.profiles (id) on delete set null,
  rating_avg numeric(3, 2) not null default 0 check (rating_avg between 0 and 5),
  review_count int not null default 0 check (review_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index studios_status_type_idx on public.studios (status, session_type);
create index studios_city_idx on public.studios (lower(city));
create index studios_owner_idx on public.studios (owner_id);

create table public.studio_photos (
  id uuid primary key default gen_random_uuid(),
  studio_id uuid not null references public.studios (id) on delete cascade,
  url text not null,
  alt text,
  sort_order int not null default 0
);
create index studio_photos_studio_idx on public.studio_photos (studio_id, sort_order);

create table public.studio_facilities (
  studio_id uuid not null references public.studios (id) on delete cascade,
  facility_slug text not null references public.facilities (slug) on delete restrict,
  primary key (studio_id, facility_slug)
);
create index studio_facilities_facility_idx on public.studio_facilities (facility_slug);

create table public.packages (
  id uuid primary key default gen_random_uuid(),
  studio_id uuid not null references public.studios (id) on delete cascade,
  name text not null,
  duration_minutes int not null check (duration_minutes > 0),
  price integer not null check (price >= 0),
  includes text[] not null default '{}',
  is_self_service boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index packages_studio_idx on public.packages (studio_id, is_active);

create table public.studio_hours (
  studio_id uuid not null references public.studios (id) on delete cascade,
  weekday smallint not null check (weekday between 0 and 6),
  open_time time not null default '09:00',
  close_time time not null default '18:00',
  is_closed boolean not null default false,
  primary key (studio_id, weekday),
  constraint studio_hours_range check (close_time > open_time)
);

alter table public.studios enable row level security;
alter table public.studio_photos enable row level security;
alter table public.studio_facilities enable row level security;
alter table public.packages enable row level security;
alter table public.studio_hours enable row level security;

create policy "studios: baca yang published"
  on public.studios for select
  to anon, authenticated
  using (status = 'published');

create policy "studio_photos: baca publik"
  on public.studio_photos for select
  to anon, authenticated
  using (true);

create policy "studio_facilities: baca publik"
  on public.studio_facilities for select
  to anon, authenticated
  using (true);

create policy "packages: baca publik"
  on public.packages for select
  to anon, authenticated
  using (is_active);

create policy "studio_hours: baca publik"
  on public.studio_hours for select
  to anon, authenticated
  using (true);

create trigger studios_set_updated_at
  before update on public.studios
  for each row execute function public.set_updated_at();
