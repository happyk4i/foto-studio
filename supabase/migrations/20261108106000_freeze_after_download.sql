-- Unduhan boleh diulang (tautan Drive bisa hilang), tetapi pilihan dibekukan:
-- begitu ada foto yang diunduh, klien tidak bisa memilih/membatalkan foto lain.
-- Admin tetap bisa membuka kunci lewat admin_gallery_reset_downloads.

create or replace function public.gallery_download(p_code text, p_pin text, p_file_id text)
returns integer
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  g public.client_galleries;
  used integer;
  already timestamptz;
begin
  g := public.gallery_check(p_code, p_pin);

  select downloaded_at into already
  from public.client_selections
  where gallery_id = g.id and file_id = p_file_id;

  if not found then
    raise exception 'Foto belum ada di daftar pilihan' using errcode = '22023';
  end if;

  -- Sudah pernah diunduh: boleh dibuka/diunduh lagi, tidak menambah hitungan.
  if already is null then
    select count(*) into used
    from public.client_selections
    where gallery_id = g.id and downloaded_at is not null;

    if g.download_limit > 0 and used >= g.download_limit then
      raise exception 'Batas unduh sudah tercapai (%)', g.download_limit using errcode = '23514';
    end if;

    update public.client_selections
    set downloaded_at = now()
    where gallery_id = g.id and file_id = p_file_id;
  end if;

  select count(*) into used
  from public.client_selections
  where gallery_id = g.id and downloaded_at is not null;

  return case when g.download_limit = 0 then -1 else g.download_limit - used end;
end;
$$;

-- Setelah ada unduhan, daftar pilihan dibekukan.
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

  if exists (
    select 1 from public.client_selections
    where gallery_id = g.id and downloaded_at is not null
  ) and not exists (
    select 1 from public.client_selections
    where gallery_id = g.id and file_id = p_file_id
  ) then
    raise exception 'Pilihan sudah dibekukan karena ada foto yang diunduh. Hubungi studio bila perlu diubah.'
      using errcode = '23514';
  end if;

  select count(*) into used from public.client_selections where gallery_id = g.id;

  if not exists (
    select 1 from public.client_selections
    where gallery_id = g.id and file_id = p_file_id
  ) and g.download_limit > 0 and used >= g.download_limit then
    raise exception 'Batas unduh sudah tercapai (%)', g.download_limit using errcode = '23514';
  end if;

  insert into public.client_selections (gallery_id, file_id, file_name, note)
  values (g.id, p_file_id, p_file_name, p_note)
  on conflict (gallery_id, file_id) do update set note = coalesce(excluded.note, public.client_selections.note);

  select count(*) into used from public.client_selections where gallery_id = g.id;
  return case when g.download_limit = 0 then -1 else g.download_limit - used end;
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

  if exists (
    select 1 from public.client_selections
    where gallery_id = g.id and downloaded_at is not null
  ) then
    raise exception 'Pilihan sudah dibekukan karena ada foto yang diunduh. Hubungi studio bila perlu diubah.'
      using errcode = '23514';
  end if;

  delete from public.client_selections where gallery_id = g.id and file_id = p_file_id;

  select count(*) into used from public.client_selections where gallery_id = g.id;
  return case when g.download_limit = 0 then -1 else g.download_limit - used end;
end;
$$;

-- Admin bisa membuka kunci (misal salah klik / tautan Drive bermasalah).
create or replace function public.admin_gallery_reset_downloads(p_gallery_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  affected integer;
begin
  if not public.is_admin() then
    raise exception 'Bukan admin' using errcode = '42501';
  end if;

  update public.client_selections
  set downloaded_at = null
  where gallery_id = p_gallery_id and downloaded_at is not null;

  get diagnostics affected = row_count;
  return affected;
end;
$$;

revoke all on function public.gallery_download(text, text, text) from public;
revoke all on function public.gallery_pick(text, text, text, text, text) from public;
revoke all on function public.gallery_unpick(text, text, text) from public;
revoke all on function public.admin_gallery_reset_downloads(uuid) from public;

grant execute on function public.gallery_download(text, text, text) to anon, authenticated;
grant execute on function public.gallery_pick(text, text, text, text, text) to anon, authenticated;
grant execute on function public.gallery_unpick(text, text, text) to anon, authenticated;
grant execute on function public.admin_gallery_reset_downloads(uuid) to authenticated;
