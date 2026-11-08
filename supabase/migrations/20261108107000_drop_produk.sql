-- Hapus layanan foto produk beserta paket & booking ujinya.
delete from public.payments
where booking_id in (select id from public.bookings where service_slug = 'produk');

delete from public.bookings where service_slug = 'produk';
delete from public.packages where service_slug = 'produk';
delete from public.gallery where category = 'produk';
delete from public.addons where name ilike '%produk%';

update public.client_galleries
set booking_id = null
where booking_id not in (select id from public.bookings);

delete from public.services where slug = 'produk';
