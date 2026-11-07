create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  sort_order int not null default 0,
  is_published boolean not null default true
);

alter table public.faqs enable row level security;

create policy "faqs: baca yang published"
  on public.faqs for select
  to anon, authenticated
  using (is_published);
