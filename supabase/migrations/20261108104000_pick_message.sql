-- Pesan lebih jujur: kalau semua pilihan sudah diunduh, tidak ada yang bisa dibatalkan.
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
  revisable integer;
begin
  g := public.gallery_check(p_code, p_pin);

  select count(*) into used from public.client_selections where gallery_id = g.id;
  select count(*) into revisable
  from public.client_selections
  where gallery_id = g.id and downloaded_at is null;

  if not exists (
    select 1 from public.client_selections
    where gallery_id = g.id and file_id = p_file_id
  ) and g.download_limit > 0 and used >= g.download_limit then
    if revisable = 0 then
      raise exception 'Batas unduh % foto sudah terpakai dan semuanya sudah diunduh — tidak bisa diganti.',
        g.download_limit using errcode = '23514';
    end if;
    raise exception 'Batas unduh sudah tercapai (%). Batalkan salah satu yang belum diunduh untuk mengganti.',
      g.download_limit using errcode = '23514';
  end if;

  insert into public.client_selections (gallery_id, file_id, file_name, note)
  values (g.id, p_file_id, p_file_name, p_note)
  on conflict (gallery_id, file_id) do update set note = coalesce(excluded.note, public.client_selections.note);

  select count(*) into used from public.client_selections where gallery_id = g.id;
  return case when g.download_limit = 0 then -1 else g.download_limit - used end;
end;
$$;

revoke all on function public.gallery_pick(text, text, text, text, text) from public;
grant execute on function public.gallery_pick(text, text, text, text, text) to anon, authenticated;
