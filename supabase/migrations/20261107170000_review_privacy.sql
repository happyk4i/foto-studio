-- Publik tidak perlu akses tabel reviews mentah (ikut membawa user_id & booking_id).
-- Ulasan publik dibaca lewat fungsi studio_reviews() yang hanya mengembalikan nama depan.
revoke select on public.reviews from anon;
