-- Unduh = komitmen. Setelah diunduh, pilihan terkunci dan tidak bisa dibatalkan/diganti.
alter table public.client_selections add column if not exists downloaded_at timestamptz;

-- Buka galeri: sertakan status unduh per pilihan.
drop function if exists public.gallery_open(text, text);

create or replace function public.gallery_open(p_code text, p_pin text)
returns table (
  code text,
  title text,
  drive_folder_id text,
  download_limit integer,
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
    select g.code, g.title, g.drive_folder_id, g.download_limit, g.expires_on, g.is_open,
           coalesce(
             (select jsonb_agg(jsonb_build_object(
                       'file_id', s.file_id,
                       'file_name', s.file_name,
                       'note', s.note,
                       'downloaded_at', s.downloaded_at)
                     order by s.created_at)
              from public.client_selections s where s.gallery_id = g.id),
             '[]'::jsonb
           );
end;
$$;

-- Catat unduhan. Idempoten: klik kedua tidak menambah hitungan.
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

-- Pilihan yang sudah diunduh tidak boleh dibatalkan.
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
    where gallery_id = g.id and file_id = p_file_id and downloaded_at is not null
  ) then
    raise exception 'Foto yang sudah diunduh tidak bisa dibatalkan atau diganti'
      using errcode = '23514';
  end if;

  delete from public.client_selections where gallery_id = g.id and file_id = p_file_id;

  select count(*) into used from public.client_selections where gallery_id = g.id;
  return case when g.download_limit = 0 then -1 else g.download_limit - used end;
end;
$$;

revoke all on function public.gallery_open(text, text) from public;
revoke all on function public.gallery_download(text, text, text) from public;
revoke all on function public.gallery_unpick(text, text, text) from public;

grant execute on function public.gallery_open(text, text) to anon, authenticated;
grant execute on function public.gallery_download(text, text, text) to anon, authenticated;
grant execute on function public.gallery_unpick(text, text, text) to anon, authenticated;
