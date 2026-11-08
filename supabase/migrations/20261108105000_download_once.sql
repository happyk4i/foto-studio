-- Unduhan hanya sekali. Setelah terkunci, unduhan berikutnya ditolak (bukan idempoten).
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

  if already is not null then
    raise exception 'Foto ini sudah diunduh. Terkunci dan tidak bisa diunduh lagi.'
      using errcode = '23514';
  end if;

  select count(*) into used
  from public.client_selections
  where gallery_id = g.id and downloaded_at is not null;

  if g.download_limit > 0 and used >= g.download_limit then
    raise exception 'Batas unduh sudah tercapai (%)', g.download_limit using errcode = '23514';
  end if;

  update public.client_selections
  set downloaded_at = now()
  where gallery_id = g.id and file_id = p_file_id;

  select count(*) into used
  from public.client_selections
  where gallery_id = g.id and downloaded_at is not null;

  return case when g.download_limit = 0 then -1 else g.download_limit - used end;
end;
$$;

revoke all on function public.gallery_download(text, text, text) from public;
grant execute on function public.gallery_download(text, text, text) to anon, authenticated;
