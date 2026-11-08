-- Kode diskon: klien memasukkan kode saat booking, admin mengelola kodenya.
-- Nominal potongan tetap dihitung DB, klien tidak bisa mengarang.

create table if not exists public.discount_codes (
  code text primary key check (code ~ '^[A-Z0-9_-]{3,20}$'),
  kind text not null check (kind in ('percent', 'amount')),
  value integer not null check (value > 0),
  min_spend integer not null default 0 check (min_spend >= 0),
  max_uses integer check (max_uses is null or max_uses > 0),
  expires_on date,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint discount_codes_percent_range check (kind <> 'percent' or value <= 100)
);

alter table public.discount_codes enable row level security;

drop policy if exists "discount_codes: admin baca" on public.discount_codes;
create policy "discount_codes: admin baca"
  on public.discount_codes for select to authenticated
  using (public.is_admin());

drop policy if exists "discount_codes: admin tulis" on public.discount_codes;
create policy "discount_codes: admin tulis"
  on public.discount_codes for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Anon tidak diberi policy: daftar kode tidak bisa dibaca umum, hanya lewat RPC di bawah.

alter table public.bookings add column if not exists discount_code text
  references public.discount_codes (code) on update cascade on delete set null;

-- ── Cek kode dari halaman booking (tanpa membocorkan daftar kode) ──────────────
create or replace function public.discount_check(p_code text, p_subtotal integer)
returns table (kind text, value integer, amount integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  v public.discount_codes;
  v_used integer;
begin
  select * into v from public.discount_codes d where upper(d.code) = upper(btrim(p_code));

  if not found then
    raise exception 'Kode diskon "%" tidak ditemukan.', upper(btrim(p_code)) using errcode = '23514';
  end if;
  if not v.is_active then
    raise exception 'Kode diskon "%" sudah tidak aktif.', v.code using errcode = '23514';
  end if;
  if v.expires_on is not null and v.expires_on < current_date then
    raise exception 'Kode diskon "%" sudah berakhir pada %.', v.code, to_char(v.expires_on, 'DD-MM-YYYY')
      using errcode = '23514';
  end if;
  if coalesce(p_subtotal, 0) < v.min_spend then
    raise exception 'Kode diskon "%" butuh transaksi minimal Rp %.', v.code, v.min_spend using errcode = '23514';
  end if;

  if v.max_uses is not null then
    select count(*) into v_used
    from public.bookings b
    where upper(b.discount_code) = v.code and b.status <> 'cancelled';
    if v_used >= v.max_uses then
      raise exception 'Kode diskon "%" sudah habis dipakai (% kali).', v.code, v.max_uses using errcode = '23514';
    end if;
  end if;

  return query
    select v.kind, v.value,
      case
        when v.kind = 'percent' then least(p_subtotal, round(p_subtotal * v.value / 100.0)::int)
        else least(p_subtotal, v.value)
      end;
end;
$$;

grant execute on function public.discount_check(text, integer) to anon, authenticated;

-- ── Trigger booking: diskon hanya dari kode ───────────────────────────────────
create or replace function public.apply_booking_discount()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v public.discount_codes;
  v_used integer;
begin
  new.subtotal := coalesce(new.subtotal, new.total_price);

  if new.discount_code is null or btrim(new.discount_code) = '' then
    new.discount_code := null;
    -- Baris baru tidak boleh membawa potongan karangan; baris lama (diskon manual) dibiarkan.
    if tg_op = 'INSERT' then
      new.discount_kind := null;
      new.discount_value := 0;
      new.discount_amount := 0;
      new.discount_note := null;
    end if;
    new.total_price := new.subtotal - coalesce(new.discount_amount, 0);
    return new;
  end if;

  new.discount_code := upper(btrim(new.discount_code));

  select * into v from public.discount_codes d where d.code = new.discount_code;
  if not found then
    raise exception 'Kode diskon "%" tidak ditemukan.', new.discount_code using errcode = '23514';
  end if;
  if not v.is_active then
    raise exception 'Kode diskon "%" sudah tidak aktif.', v.code using errcode = '23514';
  end if;
  if v.expires_on is not null and v.expires_on < current_date then
    raise exception 'Kode diskon "%" sudah berakhir pada %.', v.code, to_char(v.expires_on, 'DD-MM-YYYY')
      using errcode = '23514';
  end if;
  if new.subtotal < v.min_spend then
    raise exception 'Kode diskon "%" butuh transaksi minimal Rp %.', v.code, v.min_spend using errcode = '23514';
  end if;

  if v.max_uses is not null then
    select count(*) into v_used
    from public.bookings b
    where upper(b.discount_code) = v.code
      and b.status <> 'cancelled'
      and b.id <> coalesce(new.id, '00000000-0000-0000-0000-000000000000'::uuid);
    if v_used >= v.max_uses then
      raise exception 'Kode diskon "%" sudah habis dipakai (% kali).', v.code, v.max_uses using errcode = '23514';
    end if;
  end if;

  new.discount_kind := v.kind;
  new.discount_value := v.value;
  new.discount_amount := case
    when v.kind = 'percent' then least(new.subtotal, round(new.subtotal * v.value / 100.0)::int)
    else least(new.subtotal, v.value)
  end;
  new.discount_note := 'Kode ' || v.code;
  new.total_price := new.subtotal - new.discount_amount;
  return new;
end;
$$;

drop trigger if exists bookings_discount on public.bookings;
create trigger bookings_discount
  before insert or update on public.bookings
  for each row execute function public.apply_booking_discount();

-- Contoh kode siap pakai (boleh dihapus admin).
insert into public.discount_codes (code, kind, value, min_spend, max_uses)
values ('MUTU10', 'percent', 10, 0, null)
on conflict (code) do nothing;
