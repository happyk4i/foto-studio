-- Kuota pilihan → batas unduh. 0 berarti tanpa batas.
alter table public.client_galleries rename column quota to download_limit;

alter table public.client_galleries drop constraint if exists client_galleries_quota_check;
alter table public.client_galleries alter column download_limit set default 0;
alter table public.client_galleries
  add constraint client_galleries_download_limit_check check (download_limit between 0 and 500);

-- Buka galeri: kembalikan batas unduh (0 = tanpa batas).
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
             (select jsonb_agg(jsonb_build_object('file_id', s.file_id, 'file_name', s.file_name, 'note', s.note)
                               order by s.created_at)
              from public.client_selections s where s.gallery_id = g.id),
             '[]'::jsonb
           );
end;
$$;

-- Pilih foto. Sisa = download_limit - terpakai; -1 berarti tanpa batas.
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

  select count(*) into used from public.client_selections where gallery_id = g.id;

  if not exists (
    select 1 from public.client_selections
    where gallery_id = g.id and file_id = p_file_id
  ) and g.download_limit > 0 and used >= g.download_limit then
    raise exception 'Batas unduh sudah tercapai (%). Batalkan salah satu untuk mengganti.', g.download_limit
      using errcode = '23514';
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

  delete from public.client_selections where gallery_id = g.id and file_id = p_file_id;

  select count(*) into used from public.client_selections where gallery_id = g.id;
  return case when g.download_limit = 0 then -1 else g.download_limit - used end;
end;
$$;

-- Simpan galeri dari panel admin.
drop function if exists public.admin_gallery_save(uuid, text, text, text, text, integer, date, boolean, text);

create or replace function public.admin_gallery_save(
  p_id uuid,
  p_title text,
  p_drive_url text,
  p_drive_folder_id text,
  p_pin text,
  p_download_limit integer,
  p_expires_on date,
  p_is_open boolean,
  p_booking_code text default null
)
returns text
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  saved public.client_galleries;
  booking uuid;
begin
  if not public.is_admin() then
    raise exception 'Bukan admin' using errcode = '42501';
  end if;

  if p_download_limit is null or p_download_limit < 0 then
    raise exception 'Batas unduh tidak valid' using errcode = '22023';
  end if;

  if p_booking_code is not null and btrim(p_booking_code) <> '' then
    select id into booking from public.bookings where code = upper(btrim(p_booking_code));
  end if;

  if p_id is null then
    if p_pin is null or length(p_pin) < 4 then
      raise exception 'PIN minimal 4 digit' using errcode = '22023';
    end if;

    insert into public.client_galleries
      (title, drive_url, drive_folder_id, pin_hash, download_limit, expires_on, is_open, booking_id)
    values
      (btrim(p_title), p_drive_url, p_drive_folder_id, extensions.crypt(p_pin, extensions.gen_salt('bf')),
       p_download_limit, p_expires_on, p_is_open, booking)
    returning * into saved;
  else
    update public.client_galleries set
      title = btrim(p_title),
      drive_url = p_drive_url,
      drive_folder_id = p_drive_folder_id,
      download_limit = p_download_limit,
      expires_on = p_expires_on,
      is_open = p_is_open,
      booking_id = booking,
      pin_hash = case
        when p_pin is null or btrim(p_pin) = '' then pin_hash
        else extensions.crypt(p_pin, extensions.gen_salt('bf'))
      end
    where id = p_id
    returning * into saved;
  end if;

  return saved.code;
end;
$$;

revoke all on function public.gallery_open(text, text) from public;
revoke all on function public.gallery_pick(text, text, text, text, text) from public;
revoke all on function public.gallery_unpick(text, text, text) from public;
revoke all on function public.admin_gallery_save(uuid, text, text, text, text, integer, date, boolean, text) from public;

grant execute on function public.gallery_open(text, text) to anon, authenticated;
grant execute on function public.gallery_pick(text, text, text, text, text) to anon, authenticated;
grant execute on function public.gallery_unpick(text, text, text) to anon, authenticated;
grant execute on function public.admin_gallery_save(uuid, text, text, text, text, integer, date, boolean, text) to authenticated;
