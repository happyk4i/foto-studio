-- Ulasan bisa dibaca publik tanpa membuka tabel profiles (policy profiles hanya baris sendiri).
-- Nama penulis dipotong jadi nama depan saja.
create or replace function public.studio_reviews(p_studio uuid)
returns table (
  id uuid,
  rating smallint,
  body text,
  created_at timestamptz,
  author text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    r.id,
    r.rating,
    r.body,
    r.created_at,
    coalesce(nullif(split_part(trim(p.full_name), ' ', 1), ''), 'Pelanggan Studioin') as author
  from public.reviews r
  left join public.profiles p on p.id = r.user_id
  where r.studio_id = p_studio
    and r.is_published
  order by r.created_at desc
  limit 20;
$$;

grant execute on function public.studio_reviews(uuid) to anon, authenticated;

-- Rating seed lama (4,9 / 128 ulasan) tidak punya baris reviews di baliknya → nol-kan,
-- biar trigger refresh_studio_rating yang jadi satu-satunya sumber.
update public.studios
set rating_avg = 0,
    review_count = 0
where not exists (select 1 from public.reviews r where r.studio_id = studios.id);
