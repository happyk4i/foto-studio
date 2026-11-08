# PRD — Website Mutu Studio

**Status:** menunggu persetujuan
**Versi:** 1.0 (rebuild dari nol, menggantikan marketplace "Studioin")

## 1. Apa ini

Website resmi **Mutu Studio** — studio foto di **Kota Metro, Lampung**.
Bukan marketplace. Satu studio, satu lokasi. Website ini adalah wajah bisnis Anda + alat kerja harian.

Dua bagian:

1. **Situs publik** — calon klien melihat karya, paket, dan mengajukan booking.
2. **Panel admin** — Anda mengelola jadwal, booking, pembayaran, invoice, pendapatan, galeri, dan paket.

## 2. Layanan yang dijual

| Layanan | Keterangan |
|---|---|
| Prewedding | sesi pasangan, indoor/outdoor studio |
| Wisuda | foto wisuda & keluarga besar |
| Keluarga | sesi keluarga, anak, momen ulang tahun |
| Produk | foto produk untuk UMKM/online shop |

**Tambahan (add-on):** bingkai (frame) dan cetak foto — dipilih saat booking atau ditambahkan admin.

## 3. Alur booking (tanpa akun, tanpa payment gateway)

1. Klien buka **Booking**, pilih layanan/paket, pilih tanggal & jam, isi nama + WhatsApp + catatan.
2. Sistem cek bentrok slot di database; kalau bentrok, klien diminta pilih jam lain.
3. Booking masuk berstatus **Menunggu konfirmasi**.
4. Admin menerima di panel, lalu **menghubungi WhatsApp** untuk konfirmasi dan DP manual.
5. Admin menandai **Terkonfirmasi** → **Selesai** setelah sesi, atau **Dibatalkan**.
6. Setelah sesi selesai, admin bisa mencatat pembayaran lain (DP/pelunasan), menerbitkan invoice, dan mencatat penjualan add-on.

Klien bisa mengecek status booking dengan **kode booking** (tanpa login).

## 4. Peta halaman

### Publik
- `/` — beranda: hero, layanan, galeri pilihan, paket, alur booking, testimoni, FAQ, CTA WhatsApp
- `/galeri` — galeri foto per kategori (prewedding/wisuda/keluarga/produk)
- `/paket` — daftar paket + add-on (bingkai, cetak foto)
- `/booking` — form booking (pilih paket, tanggal, jam, jam selesai dihitung dari durasi paket)
- `/booking/[kode]` — status booking by kode (tanpa login)
- `/tentang` — profil studio, alamat, jam operasional, peta
- `/kontak` — WhatsApp, Instagram, alamat

### Admin (`/admin`, login email+password)
- `/admin` — ringkasan: booking hari ini/minggu ini, pendapatan bulan ini, tagihan belum dibayar, grafik 6 bulan, perlu ditindak
- `/admin/booking` — semua booking, filter status, konfirmasi/selesai/batal, catat pembayaran, buka invoice
- `/admin/jadwal` — kalender ketersediaan (slot terisi per hari)
- `/admin/transaksi` — pencatatan uang masuk (DP/pelunasan/add-on), hapus untuk koreksi
- `/admin/pendapatan` — rekap per bulan / per layanan / per metode bayar + unduh CSV
- `/admin/invoice/[kode]` — invoice siap cetak/PDF
- `/admin/paket` — CRUD paket & add-on, aktif/nonaktif
- `/admin/galeri` — unggah/hapus foto galeri, atur urutan & kategori, jadikan cover
- `/admin/pengaturan` — nama studio, alamat, WhatsApp, jam operasional, teks beranda

## 5. Model data (Supabase/Postgres)

| Tabel | Isi |
|---|---|
| `settings` | identitas studio: nama, alamat, WhatsApp, jam operasional, sosial media (1 baris) |
| `services` | layanan: prewedding, wisuda, keluarga, produk (+ urutan, deskripsi) |
| `packages` | paket: layanan, nama, durasi menit, harga, termasuk apa saja, aktif? |
| `addons` | bingkai/cetak foto: nama, harga, satuan, aktif? |
| `bookings` | kode, nama klien, WhatsApp, paket, add-on (jsonb), mulai, selesai, status, total, catatan |
| `payments` | pembayaran: booking, nominal, metode, tanggal, catatan |
| `gallery` | foto: path storage, kategori/layanan, alt, urutan, cover? |
| `blackouts` | tanggal/jam tutup (libur, maintenance) — blokir slot |

**Aturan ditegakkan di database, bukan cuma di UI:**
- Slot bentrok ditolak (`exclude` constraint pada rentang waktu).
- Pembayaran melebihi total ditolak (trigger).
- Booking batal tidak menerima pembayaran.
- Kode booking unik & dibuat otomatis.

## 6. Yang dihapus dari kode sekarang

Konsep marketplace yang tidak relevan dan harus hilang total:

- katalog multi-studio, filter tipe studio, halaman `/studio/[slug]`
- peran `partner` + dashboard partner + `owner_id` per studio
- ulasan antar-studio & moderasi ulasan
- "payout partner", "studio terverifikasi"
- 6 studio seed + foto Unsplash acak sebagai "studio lain"

**Yang dipertahankan:** token warna (terracotta/cream), font Manrope + Fraunces, struktur komponen (atoms/molecules/organisms), pola Supabase + RLS, dan gaya editorial hangat.

## 7. Teknis

- **React 19 + Vite + React Router** (tanpa Next.js), TypeScript, Tailwind v4 (token `@theme` dipertahankan)
- **Prerender** halaman publik saat build (HTML statis + meta per route) agar Google & preview WhatsApp benar
- **Supabase diakses langsung dari browser**; pengaman = RLS (bukan server sendiri)
- Supabase (Postgres + Storage) — migration dari nol, RLS: publik hanya baca yang tayang; admin (satu akun) penuh
- Login admin: 1 akun email+password (tanpa registrasi publik)
- Nominal Rupiah. Tanpa payment gateway; konfirmasi & DP manual via WhatsApp.

## 7b. Keputusan isi (dari pemilik)

- Nama: **Mutu Studio** · Kota: **Metro, Lampung**
- WhatsApp booking: **087715569281** — harus bisa diubah dari `/admin/pengaturan`
- Jam operasional: **Senin–Sabtu 10.00–20.00, Minggu tutup**
- Harga paket & add-on: diisi placeholder, semuanya bisa diubah admin
- Add-on bingkai & cetak foto: **ditampilkan di form booking**

## 8. Isi konten (placeholder sampai Anda kirim yang asli)

- Nama: **Mutu Studio** · Kota: **Metro, Lampung**
- Foto: pakai foto demo berlabel jelas di `README` bahwa itu placeholder, siap diganti lewat `/admin/galeri`
- Harga paket & jam operasional: **ditanyakan ke Anda** sebelum isi data awal

## 9. Definisi selesai

1. Situs publik bisa dibuka, mobile & desktop rapi, tanpa error.
2. Klien bisa mengajukan booking dengan nama + WhatsApp; slot bentrok ditolak database.
3. Klien bisa cek status pakai kode booking.
4. Admin login → langsung dashboard; mengelola booking, pembayaran, invoice, pendapatan, paket, galeri, pengaturan.
5. Tidak ada sisa kata/konsep "marketplace", "partner", atau multi-studio di UI maupun kode.
6. Build + typecheck bersih, dan setiap alur diuji dengan data nyata.
