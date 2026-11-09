# Mutu Studio

Situs + panel admin untuk **satu studio foto milik sendiri** (bukan marketplace):
prewedding, wisuda, dan sesi keluarga. Semua data di Supabase, diakses dari browser,
pengaman utamanya **RLS di Postgres**.

## Stack

| Bagian | Teknologi |
| --- | --- |
| Frontend | Vite 7 + React 19 + React Router 7 |
| Styling | Tailwind v4 (`@tailwindcss/vite`), token 3 lapis di `src/index.css` |
| Identitas | Logo `public/logo.png` + `logo-mark.png` (dari logo studio); palet biru `#004898` & hijau `#007A32` |
| Data | `@supabase/supabase-js` (publishable key) + TanStack Query |
| Auth | Supabase Auth email+password, khusus admin (`admin_users`) |
| Deploy | Static (Vercel/Netlify/Cloudflare Pages) + fallback SPA |

## Struktur

```
src/
  pages/              publik: home, portofolio, paket, booking, booking-status, tentang, kontak, masuk
  pages/admin/        ringkasan, booking, jadwal, transaksi, pendapatan, paket, portofolio, seleksi,
                      pengaturan, invoice
  components/         ui/button, ui/badge, site-chrome, public-layout
  hooks/              use-settings, use-admin (query + ringkasan uang)
  lib/                supabase, queries (semua akses data), types, utils, media, defaults
supabase/migrations/  skema + RLS + seed
scripts/              prerender.mjs (build), serve.mjs (server produksi SPA), sql.mjs (SQL remote)
```

## Menjalankan

```bash
npm install
cp .env.example .env.local     # isi URL + publishable key
npm run dev                    # http://localhost:3210
npm run build                  # tsc + vite build + prerender rute publik
npm run preview                # cek hasil build di :3210
```

`.env.local`:

```
VITE_SUPABASE_URL=https://<ref>.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_...
VITE_CLOUDINARY_CLOUD_NAME=v6nshhyd
VITE_CLOUDINARY_UPLOAD_PRESET="foto studio"   # upload preset unsigned
VITE_GOOGLE_API_KEY=<opsional, untuk thumbnail Drive di seleksi foto>
```

Tanpa variabel itu situs tetap tampil memakai `STUDIO_FALLBACK` di `src/lib/defaults.ts`,
tapi katalog dan booking tidak jalan.

## Database

Terapkan migrasi sesuai urutan nama file. Kalau `db.<ref>.supabase.co` hanya IPv6,
pakai **Session pooler**:

```bash
export SUPABASE_DB_URL='postgresql://postgres.<ref>:<pw>@aws-0-<region>.pooler.supabase.com:5432/postgres'
node scripts/sql.mjs supabase/migrations/20261108090000_mutu_studio_init.sql
node scripts/sql.mjs supabase/migrations/20261108091000_gallery_seed.sql
node scripts/sql.mjs supabase/migrations/20261108092000_busy_slots.sql
# lanjutkan sisanya sesuai urutan: discount_payment_void_selection, download_limit,
# download_commit, drop_produk, sheet_webhook, discount_codes
```

Setelah akun admin dibuat (signup), daftarkan sebagai admin:

```sql
insert into public.admin_users (user_id) values ('<auth user id>');
```

### Yang dijaga database, bukan aplikasi

- **Anti-bentrok**: exclusion constraint pada `bookings`. Dua klien memilih slot yang sama →
  yang kedua ditolak DB, bukan sekadar diperiksa di UI.
- **Pembayaran**: trigger menolak nominal yang membuat total bayar melebihi harga booking, dan
  menolak pembayaran untuk booking yang dibatalkan (`23514`).
- **Anon tidak bisa membaca `bookings`**. Status dicek lewat RPC `booking_status(p_code)`.
- **Slot terisi** dibaca lewat RPC `busy_slots(p_from, p_to)` — hanya rentang waktu, tanpa
  nama/telepon pelanggan.
- **Insert tanpa RETURNING**: `anon` tidak punya SELECT policy di `bookings`, jadi kode booking
  dibuat di klien (`MS-YYMMDD-XXXXX`); keunikan dijaga constraint + satu kali retry.
- **Diskon berupa kode**: tabel `discount_codes` (persen/nominal, minimal belanja, batas pemakaian,
  masa berlaku, aktif/nonaktif). Klien mengetik kode di form booking; validasi + potongan dihitung
  trigger `apply_booking_discount`, jadi nominal tidak bisa dikarang klien. RPC
  `discount_check(code, subtotal)` hanya memvalidasi satu kode — daftar kode tidak bisa dibaca anon.
  Admin membuat/menghapus/menonaktifkan kode di `/admin/diskon`.
- **Double booking**: kalau dua klien mengirim bersamaan, yang kedua kena `23P01` dari
  `bookings_no_overlap`; UI menampilkan "Slot itu baru saja terisi orang lain" dan memuat ulang slot.
- **Gambar portofolio** disimpan di **Cloudinary** (cloud `v6nshhyd`, upload preset unsigned
  `foto studio`). Unggah langsung dari browser via `src/lib/cloudinary.ts` — tanpa server, tanpa API
  secret. URL disajikan dengan `f_auto,q_auto,w_…` supaya ringan. Foto contoh yang tadinya Unsplash
  sudah dipindahkan semua ke Cloudinary (`src/lib/media.ts`).
- **Storage** bucket `gallery` lama tidak dipakai lagi; dibiarkan agar tidak menghapus objek lama.

## Rekap ke Google Spreadsheet

Admin › Pendapatan › **Kirim ke Google Sheet** mengirim seluruh transaksi + ringkasan ke Google
Spreadsheet lewat **Apps Script Web App** (gratis, tanpa OAuth, tanpa service account):

1. Buat Spreadsheet, buka Extensions → Apps Script, tempel kode dari panel admin (`src/lib/sheets.ts`).
2. Deploy → New deployment → Web app, Execute as **Me**, Who has access **Anyone**.
3. Tempel URL `/exec` ke kolom di panel → simpan otomatis saat mengirim.

Aplikasi mengirim `POST` dengan `Content-Type: text/plain` (menghindari preflight CORS). Apps Script
tidak mengirim header CORS, jadi balasannya tidak selalu bisa dibaca — toast akan berbunyi
“terkirim, cek Spreadsheet” pada kasus itu. CSV tetap tersedia sebagai cadangan.

## Alur bisnis

1. Klien mengisi form booking: layanan → paket → tanggal → jam. Slot dihitung dari
   `settings.hours` dikurangi booking aktif dan `blackouts`, dengan durasi paket diperhitungkan.
2. Booking masuk `pending` dan mendapat kode. `/booking/<kode>` menampilkan status, rincian,
   dan sisa tagihan.
3. Admin (login → langsung `/admin`): konfirmasi → catat DP/pelunasan → invoice siap cetak/PDF.
4. Booking `completed`: status selesai; pendapatan tetap dihitung dari pembayaran yang tercatat.

Admin **tidak** bisa membuat booking — form booking hanya ada di sisi publik.

## Halaman

Publik: `/`, `/portofolio` (`/galeri` dialihkan), `/paket`, `/booking`, `/booking/<kode>`, `/tentang`,
`/kontak`, `/masuk`.

Admin: `/admin` (ringkasan), `/admin/booking`, `/admin/jadwal`, `/admin/transaksi`,
`/admin/pendapatan`, `/admin/paket`, `/admin/portofolio`, `/admin/diskon`, `/admin/seleksi`,
`/admin/pengaturan`, `/admin/invoice/<kode>`.

## Diskon

Admin memberi diskon per booking (persen atau nominal) di `/admin/booking`. Yang disimpan
adalah permintaannya (`discount_kind`, `discount_value`); **potongan dan total dihitung trigger
DB** (`apply_booking_discount`), jadi klien tidak bisa mengarang total. Invoice dan halaman
status menampilkan subtotal, diskon, lalu total.

## Transaksi tidak bisa dihapus

`payments` punya `status` (`valid`/`failed`). Yang gagal **tetap tersimpan** (alasan + waktu
void) tetapi tidak dihitung sebagai pendapatan. Delete diblokir dua lapis:

- policy RLS hanya `select/insert/update` (tidak ada `delete`);
- trigger `payments_no_delete` melempar `23514` bila ada jalur lain (service_role, cascade).

Rekap transaksi bisa diunduh sebagai CSV di `/admin/transaksi` (kolom status & alasan gagal ikut).

## Seleksi foto klien

Admin membuat galeri di `/admin/seleksi`: tempel tautan folder Google Drive, atur PIN, batas unduh
pilihan, dan masa berlaku. Klien membuka `/seleksi/<kode>` lalu memasukkan PIN.

- Folder Drive dibagikan "siapa pun yang punya tautan · hanya lihat"; aplikasi tidak pernah
  mengunggah atau mengunduh foto.
- Semua baca/tulis klien lewat RPC `security definer` (`gallery_open`, `gallery_pick`,
  `gallery_unpick`); PIN dicocokkan dengan `crypt()` di DB, tabelnya tidak bisa dibaca anon.
- Kuota ditegakkan di DB (`23514 Kuota pilihan sudah penuh`), bukan hanya menonaktifkan tombol.
- `download_limit` = batas unduh: **0 berarti tanpa batas**, selain itu jumlah foto yang boleh
  diambil klien. Ditegakkan di DB (`23514 Batas unduh sudah tercapai`).
- **Unduh = komitmen.** Klik Unduh membuka konfirmasi lebih dulu; setelah dikonfirmasi,
  `client_selections.downloaded_at` terisi dan pilihan **terkunci** — `gallery_unpick` menolak
  (`23514 Foto yang sudah diunduh tidak bisa dibatalkan atau diganti`). Pilihan yang belum
  diunduh masih bisa dibatalkan/diganti.
- Dengan `VITE_GOOGLE_API_KEY` (Google Cloud → Drive API) klien memilih lewat thumbnail dan
  mendapat tautan **Unduh** per foto; bila folder tidak publik / key kosong, halaman memakai
  tampilan folder Drive + input nama file. Batasi API key ke HTTP referrer domain studio.
- Admin melihat dan menyalin daftar nama file yang dipilih klien.

## Palet & gradasi

Diambil langsung dari logo studio (`public/logo-mark.png`):

| Token | Nilai | Dipakai untuk |
| --- | --- | --- |
| `--color-primary` | `#004898` | tombol, tautan, harga, aksen utama |
| `--color-accent` | `#007a32` | kata kedua wordmark, aksen sekunder, centang |
| `--color-ink` / `ink-soft` | `#101619` / `#56656c` | teks utama / teks sekunder |
| `--color-background` | `#f5f7f6` | latar halaman (putih kehijauan tipis) |
| `--color-line` | `#d9e3e0` | garis pemisah |
| `--color-error` / `warning` | `#a62839` / `#7f530f` | digelapkan agar ≥4.5:1 di atas badge tint 12% |

Gradasi (utility di `src/index.css`): `.bg-brand-gradient` (biru tua → biru → hijau, 120°),
`.bg-hero-glow` (aura radial biru/hijau di hero), `.bg-brand-soft`, `.text-gradient` (teks
gradasi), `.rule-gradient` (garis pemisah gradasi). Semua teks putih di atas gradasi sudah
diukur: 13.2:1 di ujung biru tua, 5.5:1 di ujung hijau.

## Deploy

Situs ini di-hosting dari laptop sendiri: `npm run build` lalu `npm run serve` (port 4173), dan
domain `mutustudio.store` diarahkan lewat **Cloudflare Tunnel**. Langkah lengkap, termasuk solusi
rute SPA, autostart Windows, dan setelan Supabase/Google API key ada di
[`docs/DEPLOY.md`](docs/DEPLOY.md).

## Catatan teknis

- Font di-host sendiri (`src/assets/fonts/*.woff2`) — build tidak butuh jaringan.
- `scripts/prerender.mjs` menyalin `dist/index.html` ke tiap rute publik dengan `<title>` dan
  `<meta description>` sendiri; isi halaman tetap dirender klien.
- Deploy static butuh fallback SPA (`/* → /index.html`) selain folder rute hasil prerender.
- Bundle masih satu chunk ±684 kB (gzip ±193 kB). Kalau perlu, pecah rute admin dengan
  `React.lazy` — belum dilakukan karena admin hanya satu orang.
