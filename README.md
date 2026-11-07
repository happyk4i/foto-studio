# Studioin — landing page studio foto

Landing page booking studio foto (prewedding, wisuda, keluarga, produk) dengan gaya warm editorial SaaS.

## Jalankan

```bash
npm install
npm run dev     # http://localhost:3210
npm run build && npm start
```

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript
- Tailwind CSS v4 — token di `app/globals.css` (`:root` primitive → semantic, lalu `@theme inline`)
- Font self-hosted: Manrope (UI) + Fraunces (judul editorial), `app/fonts/*.woff2`

## Struktur

```
app/layout.tsx        font + metadata
app/page.tsx          komposisi section
app/globals.css       token, container, focus ring, animasi
components/Nav.tsx       announcement bar, nav sticky, menu mobile (client)
components/Hero.tsx      hero 2 kolom + kolase foto + floating cards
components/Studios.tsx   filter kategori, skeleton loading, grid kartu (client)
components/Sections.tsx  trust strip, use case, cara kerja + preview jadwal,
                         value prop, testimoni, FAQ (native <details>), CTA, footer
components/media.ts      registry foto demo (Unsplash)
```

## Catatan

- Foto memakai Unsplash (lisensi bebas) — ganti dengan aset klien di `lib/media.ts`.
- `next/font/google` gagal di build offline; font diunduh sekali dan di-host lokal.
- Sumber data: Supabase (`lib/queries/*`). `lib/seed.ts` hanya dipakai sebagai fallback saat env belum diisi.

## Supabase

Isi `.env.local` (jangan commit):

```
NEXT_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

Migration ada di `supabase/migrations/` (satu perubahan logis per file, urut
extensions → tabel → index → RLS → policy → trigger → seed).

**Pitfall jaringan:** host `db.<ref>.supabase.co` hanya punya record IPv6, jadi di
jaringan tanpa IPv6 `db push` gagal dengan `getaddrinfo ENOTFOUND`. Pakai
**Session pooler**:

```bash
npx supabase db push \
  --db-url "postgresql://postgres.<ref>:<DB_PASSWORD>@aws-0-<region>.pooler.supabase.com:5432/postgres" \
  --yes
```

Regenerate tipe setelah skema berubah:

```bash
npx supabase gen types typescript --db-url "<pooler-url>" --schema public \
  > lib/supabase/database.types.ts
```

### Route

| Route | Isi |
|---|---|
| `/` | landing (marketing layout) |
| `/studio` | katalog + filter jenis sesi |
| `/studio/[slug]` | detail studio + paket |
| `/studio/[slug]/booking` | form booking (paket, tanggal, jam) |
| `/masuk`, `/daftar` | auth email + password |
| `/akun` | booking milik user (dijaga middleware) |
| `POST /api/bookings` | buat booking (RLS + exclusion constraint anti-bentrok) |

Bentrok slot ditolak database (`bookings_no_overlap`, kode `23P01`) dan diterjemahkan
jadi pesan "Jadwal tersebut sudah terisi" oleh `lib/supabase-error.ts`.

## Dashboard partner

Route `/partner` (guard: user login + `profiles.role` = `partner`/`admin`).

| Halaman | Fungsi |
|---|---|
| `/partner` | ringkasan: perlu konfirmasi, terkonfirmasi, pendapatan, rating, sesi terdekat |
| `/partner/studio` | ubah nama, kota, deskripsi, harga mulai, status tayang |
| `/partner/paket` | tambah / aktif-nonaktifkan / hapus paket |
| `/partner/booking` | konfirmasi, tandai selesai, batalkan (dengan dialog konfirmasi) |

Semua akses dibatasi RLS berbasis `studios.owner_id = auth.uid()` — partner lain tidak
bisa membaca maupun mengubah studio yang bukan miliknya (PATCH ke studio lain
mengembalikan 0 baris, bukan error).

Jadikan akun partner (butuh akses DB):

```bash
node scripts/sql.mjs scripts/grant-partner.sql   # contoh: akun QA → pemilik Studio Senja
```

## Foto studio (Storage)

Route `/partner/foto` — unggah, jadikan cover, hapus.

- Bucket `studio-photos` (publik untuk baca). **DB menyimpan path objek**, bukan URL; URL publik dibuat
  oleh `photoUrl()` di `lib/storage.ts` (nilai lama berbentuk `https://...` tetap jalan).
- Folder wajib `<studio_id>/…` — API menolak path di luar itu (400), termasuk percobaan traversal.
- Policy storage: staff boleh unggah/hapus **hanya di folder studio miliknya** (`owns_studio_folder()`);
  policy `select` untuk staff wajib ada, kalau tidak `storage.remove()` menghapus 0 objek secara diam-diam
  (file jadi orphan padahal baris DB terhapus).
- Batas upload di level bucket: 8 MB + JPG/PNG/WebP (`20261107140000_bucket_limits.sql`) — bukan cuma validasi client.

## Ulasan

- Hanya untuk booking berstatus `completed` milik sendiri, sekali per booking (unique `booking_id`),
  ditegakkan RLS + constraint — API memetakan `23505` jadi 409 "Booking ini sudah diulas".
- Rating studio (`rating_avg`, `review_count`) **hanya** dihitung trigger `refresh_studio_rating`.
  Nilai seed lama (4,9 / 128 ulasan) dinolkan di `20261107160000_reviews_public.sql` karena tidak ada
  baris `reviews` di baliknya.
- Publik membaca ulasan lewat RPC `studio_reviews(studio_uuid)` yang hanya mengembalikan **nama depan**.
  Tabel `reviews` dicabut dari `anon` (`20261107170000_review_privacy.sql`) agar `user_id`/`booking_id`
  tidak ikut terekspos — `profiles` sendiri hanya bisa dibaca pemiliknya.
- `/akun` memfilter booking dengan `user_id = auth.uid()`: policy partner juga mengizinkan pemilik studio
  membaca booking studionya, jadi filter eksplisit wajib di halaman customer.

## Panel admin

Route `/admin`, guard: `profiles.role = 'admin'` (user login non-admin diarahkan ke `/akun`).

| Halaman | Fungsi |
|---|---|
| `/admin` | statistik lintas studio + tabel semua studio (owner, rating, status) |
| `/admin/ulasan` | moderasi 50 ulasan terbaru: sembunyikan/tampilkan |

- Policy admin ada di `20261107180000_admin_policies.sql` (`is_admin()` untuk studios, photos, packages,
  facilities, bookings, reviews, profiles).
- Menurunkan studio ke `draft` langsung menghilangkan dari katalog (detail jadi 404).
- Menyembunyikan ulasan memicu trigger `refresh_studio_rating`, jadi `rating_avg`/`review_count` ikut turun.
- Akun demo & password ada di `docs/kredensial-demo.txt` (git-ignored).

## Panel admin (operasional studio)

| Halaman | Isi |
|---|---|
| `/admin` | ringkasan: pendapatan bulan ini, total diterima, tagihan belum dibayar, grafik 6 bulan, perlu ditindak, transaksi terbaru |
| `/admin/booking` | semua booking lintas studio, filter status, ubah status, **catat pembayaran**, tautan invoice |
| `/admin/transaksi` | daftar uang masuk (metode, tanggal, catatan) + hapus untuk koreksi |
| `/admin/pendapatan` | rekap per bulan / per studio / per metode + unduh CSV |
| `/admin/katalog` | ubah data studio, status tayang, kelola paket (tambah/harga/nonaktif/hapus) |
| `/admin/ulasan` | moderasi ulasan (sembunyikan memicu hitung ulang rating) |
| `/admin/invoice/[kode]` | invoice siap cetak (`window.print()` → PDF), nomor `INV-<kode tanpa BK->` |

Pembayaran (`20261107190000_payments.sql`):

- `payments` menyimpan satu baris per uang masuk: `amount`, `method` (transfer/qris/tunai/edc), `paid_at`, `note`, `recorded_by`.
- Status bayar **diturunkan** dari `sum(payments)` vs `bookings.total_price` → `unpaid` / `partial` / `paid`.
- Kelebihan bayar ditolak trigger `guard_payment_amount` (23514), booking `cancelled` ditolak `guard_payment_status`.
- RLS: admin kelola semua, customer baca miliknya, partner baca studio miliknya (insert tetap ditolak: 42501).
- Invoice tidak punya tabel sendiri — nomor diturunkan dari kode booking agar tidak ada dua sumber kebenaran.
