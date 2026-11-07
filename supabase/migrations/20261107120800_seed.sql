-- Seed katalog awal (foto demo Unsplash, ganti dengan aset klien di produksi)
insert into public.session_types (slug, label, description, sort_order) values
  ('prewedding', 'Prewedding', 'Sesi foto pasangan sebelum hari besar.', 1),
  ('wisuda', 'Wisuda', 'Potret kelulusan dengan properti lengkap.', 2),
  ('keluarga', 'Keluarga', 'Sesi hangat bersama keluarga.', 3),
  ('produk', 'Produk', 'Foto katalog dengan pencahayaan terkontrol.', 4)
on conflict (slug) do nothing;

insert into public.facilities (slug, label) values
  ('natural-light', 'Natural light'),
  ('makeup-room', 'Makeup room'),
  ('parkir', 'Parkir'),
  ('backdrop-polos', 'Backdrop polos'),
  ('properti-toga', 'Properti toga'),
  ('ac', 'AC'),
  ('ruang-keluarga', 'Ruang keluarga'),
  ('meja-produk', 'Meja produk'),
  ('softbox', 'Softbox'),
  ('set-kayu', 'Set kayu'),
  ('wifi', 'WiFi'),
  ('backdrop-linen', 'Backdrop linen')
on conflict (slug) do nothing;

insert into public.studios (slug, name, city, address, session_type, price_from, cover_url, rating_avg, review_count, description) values
  ('studio-senja', 'Studio Senja', 'Jakarta Selatan', 'Jl. Kemang Selatan No. 21', 'prewedding', 350000,
   'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1200&q=80', 4.90, 128,
   'Studio 8x10 m dengan jendela besar, set bunga kering, dan ruang makeup terpisah.'),
  ('ruang-putih', 'Ruang Putih', 'Bandung', 'Jl. Sukajadi No. 8', 'wisuda', 275000,
   'https://images.unsplash.com/photo-1627556704290-2b1f5853ff78?auto=format&fit=crop&w=1200&q=80', 4.80, 94,
   'Backdrop polos, properti toga, dan area tunggu ber-AC. Cocok untuk potret kelulusan.'),
  ('rumah-cahaya', 'Rumah Cahaya', 'Yogyakarta', 'Jl. Kaliurang KM 5', 'keluarga', 300000,
   'https://images.unsplash.com/photo-1542037104857-ffbb0b9155fb?auto=format&fit=crop&w=1200&q=80', 4.90, 156,
   'Rumah studio dengan taman kecil dan cahaya alami pagi sampai sore.'),
  ('lensa-pagi', 'Lensa Pagi', 'Surabaya', 'Jl. Darmo Permai No. 3', 'produk', 320000,
   'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80', 4.70, 62,
   'Meja produk putar, softbox ganda, dan pendamping untuk foto katalog.'),
  ('studio-kayu', 'Studio Kayu', 'Semarang', 'Jl. Pandanaran No. 44', 'prewedding', 295000,
   'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1200&q=80', 4.80, 71,
   'Set kayu hangat, area outdoor kecil, dan makeup room.'),
  ('cahaya-lembut', 'Cahaya Lembut', 'Denpasar', 'Jl. Sanur Raya No. 12', 'wisuda', 265000,
   'https://images.unsplash.com/photo-1475503572774-15a45e5d60b9?auto=format&fit=crop&w=1200&q=80', 4.60, 58,
   'Studio dengan backdrop linen dan opsi sesi pantai pada sore hari.')
on conflict (slug) do nothing;

-- Fasilitas per studio
insert into public.studio_facilities (studio_id, facility_slug)
select s.id, f.slug
from public.studios s
join (values
  ('studio-senja', 'natural-light'),
  ('studio-senja', 'makeup-room'),
  ('studio-senja', 'parkir'),
  ('ruang-putih', 'backdrop-polos'),
  ('ruang-putih', 'properti-toga'),
  ('ruang-putih', 'ac'),
  ('rumah-cahaya', 'ruang-keluarga'),
  ('rumah-cahaya', 'natural-light'),
  ('rumah-cahaya', 'parkir'),
  ('lensa-pagi', 'meja-produk'),
  ('lensa-pagi', 'softbox'),
  ('lensa-pagi', 'wifi'),
  ('studio-kayu', 'set-kayu'),
  ('studio-kayu', 'makeup-room'),
  ('studio-kayu', 'wifi'),
  ('cahaya-lembut', 'backdrop-linen'),
  ('cahaya-lembut', 'natural-light'),
  ('cahaya-lembut', 'parkir')
) as f(studio_slug, slug) on f.studio_slug = s.slug
join public.facilities fac on fac.slug = f.slug
on conflict do nothing;

-- Paket: dua per studio
insert into public.packages (studio_id, name, duration_minutes, price, includes, is_self_service)
select s.id, p.name, p.duration, p.price, p.includes, p.self_service
from public.studios s
join (values
  ('studio-senja', 'Sesi 2 jam', 120, 350000, array['Fotografer', '20 foto edit', 'Makeup room'], false),
  ('studio-senja', 'Sesi 4 jam + 2 set', 240, 640000, array['Fotografer', '40 foto edit', '2 set dekorasi'], false),
  ('ruang-putih', 'Potret wisuda', 60, 275000, array['Fotografer', '10 foto edit', 'Properti toga'], false),
  ('ruang-putih', 'Wisuda keluarga', 120, 480000, array['Fotografer', '25 foto edit', 'Properti toga'], false),
  ('rumah-cahaya', 'Sesi keluarga', 90, 300000, array['Fotografer', '15 foto edit', 'Ruang tunggu'], false),
  ('rumah-cahaya', 'Sesi keluarga besar', 180, 550000, array['Fotografer', '35 foto edit', 'Taman'], false),
  ('lensa-pagi', 'Katalog 10 produk', 120, 320000, array['Fotografer', '10 foto edit', 'Softbox'], false),
  ('lensa-pagi', 'Self service studio', 60, 190000, array['Meja produk', 'Lighting', 'Tanpa fotografer'], true),
  ('studio-kayu', 'Sesi 2 jam', 120, 295000, array['Fotografer', '20 foto edit', 'Set kayu'], false),
  ('studio-kayu', 'Sesi outdoor', 150, 420000, array['Fotografer', '25 foto edit', 'Area taman'], false),
  ('cahaya-lembut', 'Potret wisuda', 60, 265000, array['Fotografer', '10 foto edit', 'Backdrop linen'], false),
  ('cahaya-lembut', 'Sesi pantai', 120, 450000, array['Fotografer', '20 foto edit', 'Transport lokal'], false)
) as p(studio_slug, name, duration, price, includes, self_service) on p.studio_slug = s.slug
where not exists (
  select 1 from public.packages existing
  where existing.studio_id = s.id and existing.name = p.name
);

-- Jam operasional Senin-Minggu 09:00-18:00
insert into public.studio_hours (studio_id, weekday, open_time, close_time)
select s.id, d, '09:00', '18:00'
from public.studios s
cross join generate_series(0, 6) as d
on conflict do nothing;

insert into public.faqs (question, answer, sort_order) values
  ('Apakah saya bisa membatalkan booking?',
   'Bisa. Pembatalan gratis sampai 48 jam sebelum jadwal sesi. Setelah itu, studio bisa mengenakan biaya administrasi sesuai kebijakan masing-masing, dan jumlahnya selalu ditampilkan sebelum kamu konfirmasi.', 1),
  ('Bagaimana cara memilih studio yang cocok?',
   'Mulai dari jenis sesimu, lalu bandingkan foto, fasilitas, kapasitas ruangan, dan ulasan pelanggan. Setiap studio punya halaman detail dengan contoh hasil foto dan daftar paket.', 2),
  ('Apakah harga sudah termasuk fotografer?',
   'Di halaman setiap paket tertulis jelas apa saja yang termasuk: durasi, fotografer, properti, dan jumlah hasil edit. Paket tanpa fotografer ditandai self-service agar tidak ada kejutan.', 3),
  ('Bagaimana jika jadwal saya berubah?',
   'Kamu bisa mengajukan jadwal ulang dari halaman booking, maksimal 24 jam sebelum sesi. Studio akan mengonfirmasi slot baru lewat email dan notifikasi.', 4),
  ('Apakah studio sudah terverifikasi?',
   'Ya. Sebelum tampil, kami memeriksa alamat, fasilitas, dan konsistensi hasil foto. Studio dengan ulasan bermasalah berulang akan ditinjau ulang atau diturunkan dari daftar.', 5);
