-- Anon tidak boleh membaca tabel bookings, tetapi form booking perlu tahu slot terisi.
-- Solusinya RPC yang hanya membocorkan rentang waktu, bukan data pelanggan.
create or replace function public.busy_slots(p_from timestamptz, p_to timestamptz)
returns table (start_at timestamptz, end_at timestamptz)
language sql
security definer
set search_path = public
as $$
  select b.start_at, b.end_at
  from public.bookings b
  where b.status in ('pending', 'confirmed')
    and b.start_at >= p_from
    and b.start_at <= p_to
$$;

revoke all on function public.busy_slots(timestamptz, timestamptz) from public;
grant execute on function public.busy_slots(timestamptz, timestamptz) to anon, authenticated;
