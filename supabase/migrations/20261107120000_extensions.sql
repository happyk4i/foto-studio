-- Ekstensi yang dibutuhkan skema (uuid generator + exclusion constraint untuk bentrok jadwal)
create extension if not exists "pgcrypto" with schema extensions;
create extension if not exists "btree_gist" with schema extensions;

-- Helper updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
