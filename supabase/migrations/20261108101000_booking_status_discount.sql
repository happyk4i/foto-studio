-- Tampilkan diskon ke klien lewat status booking (bukan hanya di panel admin).
drop function if exists public.booking_status(text);

create or replace function public.booking_status(p_code text)
returns table (
  code text,
  customer_name text,
  service_slug text,
  items jsonb,
  start_at timestamptz,
  end_at timestamptz,
  status text,
  subtotal integer,
  discount_amount integer,
  total_price integer,
  paid integer
)
language sql
security definer
set search_path = public
as $$
  select b.code, b.customer_name, b.service_slug, b.items, b.start_at, b.end_at, b.status,
         b.subtotal, b.discount_amount, b.total_price,
         coalesce((select sum(p.amount) from public.payments p
                   where p.booking_id = b.id and p.status = 'valid'), 0)::integer
  from public.bookings b
  where upper(b.code) = upper(btrim(p_code))
$$;

revoke all on function public.booking_status(text) from public;
grant execute on function public.booking_status(text) to anon, authenticated;
