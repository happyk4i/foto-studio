-- Ulasan hanya dari booking yang sudah selesai
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings (id) on delete cascade,
  studio_id uuid not null references public.studios (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  body text,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create index reviews_studio_idx on public.reviews (studio_id, created_at desc);
create index reviews_user_idx on public.reviews (user_id);

alter table public.reviews enable row level security;

create policy "reviews: baca yang published"
  on public.reviews for select
  to anon, authenticated
  using (is_published);

create policy "reviews: tulis untuk booking selesai milik sendiri"
  on public.reviews for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.bookings b
      where b.id = booking_id
        and b.user_id = auth.uid()
        and b.status = 'completed'
    )
  );

create policy "reviews: ubah milik sendiri"
  on public.reviews for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Ringkasan rating studio dijaga trigger, bukan dihitung di client
create or replace function public.refresh_studio_rating()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target uuid;
begin
  target := coalesce(new.studio_id, old.studio_id);

  update public.studios s
  set rating_avg = coalesce((
        select round(avg(r.rating)::numeric, 2)
        from public.reviews r
        where r.studio_id = target and r.is_published
      ), 0),
      review_count = (
        select count(*) from public.reviews r
        where r.studio_id = target and r.is_published
      )
  where s.id = target;

  return null;
end;
$$;

create trigger reviews_refresh_rating
  after insert or update or delete on public.reviews
  for each row execute function public.refresh_studio_rating();
