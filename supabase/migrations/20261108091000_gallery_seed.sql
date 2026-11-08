-- Foto contoh awal. Ganti lewat /admin/galeri dengan foto asli studio.
insert into public.gallery (url, category, alt, sort_order) values
  ('https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&q=80', 'studio', 'Interior studio foto', 10),
  ('https://images.unsplash.com/photo-1621619856624-42fd193a0661?auto=format&fit=crop&w=1200&q=80', 'studio', 'Ruang tunggu studio', 20),
  ('https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80', 'studio', 'Area sesi foto indoor', 30),
  ('https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1200&q=80', 'prewedding', 'Sesi prewedding di luar ruangan', 40),
  ('https://images.unsplash.com/photo-1591604466107-ec97de577aff?auto=format&fit=crop&w=1200&q=80', 'prewedding', 'Pasangan berpose prewedding', 50),
  ('https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1200&q=80', 'wisuda', 'Foto wisuda dengan toga', 60),
  ('https://images.unsplash.com/photo-1609220136736-443140cffec6?auto=format&fit=crop&w=1200&q=80', 'keluarga', 'Foto keluarga di studio', 70),
  ('https://images.unsplash.com/photo-1560393464-5c69a73c5770?auto=format&fit=crop&w=1200&q=80', 'produk', 'Foto produk dengan latar bersih', 80)
on conflict do nothing;
