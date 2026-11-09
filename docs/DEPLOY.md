# Deploy: mutustudio.store dari laptop sendiri

Situs ini **SPA statis** — hasil `npm run build` di folder `dist/` hanya butuh server file
+ aturan "semua rute ke index.html". Tidak butuh Node/PHP di sisi pengunjung, tidak butuh database
sendiri (data di Supabase Cloud, gambar di Cloudinary).

```
Pengunjung → Cloudflare (HTTPS) → Tunnel → laptop:4173 (scripts/serve.mjs) → dist/
```

## 1. Build

```bash
cd "C:/file adek/Hermes/Hermes Brain/foto studio"
npm run build
```

Menghasilkan `dist/` berisi 5 halaman pra-render (`/portofolio`, `/paket`, `/booking`, `/tentang`,
`/kontak`) + `robots.txt` + `sitemap.xml` + aset ber-hash.

**Penting:** variabel `VITE_*` di `.env.local` ikut "dibekukan" ke dalam bundle saat build.
Kalau isinya berubah, build ulang — bukan cukup restart server.

## 2. Jalankan server

```bash
npm run serve            # default port 4173
PORT=8080 npm run serve  # ganti port
```

Yang dilakukan `scripts/serve.mjs` (tanpa dependency tambahan):

- menyajikan berkas dari `dist/`
- rute tanpa berkas fisik (`/admin`, `/booking/MS-...`, `/seleksi/GS-...`) → `index.html`
  sehingga tidak 404 saat tautan dibuka langsung
- aset di `/assets/*` di-cache 1 tahun (`immutable`), HTML `no-cache`
- permintaan berkas ber-ekstensi yang tidak ada tetap 404 (bukan HTML palsu)

Uji cepat:

```bash
curl -o /dev/null -w "%{http_code}\n" http://localhost:4173/admin      # 200
curl -o /dev/null -w "%{http_code}\n" http://localhost:4173/booking/X  # 200
```

## 3. Arahkan domain lewat Cloudflare Tunnel

Sekali saja:

```powershell
winget install Cloudflare.cloudflared
cloudflared tunnel login
cloudflared tunnel create mutustudio
cloudflared tunnel route dns mutustudio mutustudio.store
cloudflared tunnel route dns mutustudio www.mutustudio.store
```

Hasil di mesin ini: tunnel `mutustudio` (id `f2928777-...`) + `~/.cloudflared/config.yml`
↳ `mutustudio.store` dan `www.mutustudio.store` → `http://localhost:4173`.

`~/.cloudflared/config.yml`:

```yaml
tunnel: mutustudio
credentials-file: C:\Users\Pongo\.cloudflared\<ID-TUNNEL>.json
ingress:
  - hostname: mutustudio.store
    service: http://localhost:4173
  - hostname: www.mutustudio.store
    service: http://localhost:4173
  - service: http_status:404
```

Jalankan:

```powershell
cloudflared tunnel run mutustudio
```

Tidak perlu port forwarding, tidak perlu IP publik statis, HTTPS otomatis dari Cloudflare.
DNS cukup CNAME ke `<ID-TUNNEL>.cfargotunnel.com` — **jangan** tambah A record.

## 4. Hidupkan otomatis saat laptop menyala

Cara yang dipakai di mesin ini (tidak butuh hak admin): `scripts/start-mutu.vbs` dijalankan dari
folder Startup Windows.

```bash
cp scripts/start-mutu.vbs "$APPDATA/Microsoft/Windows/Start Menu/Programs/Startup/"
wscript.exe scripts/start-mutu.vbs   # uji manual
```

Isi skripnya: menjalankan `node scripts/serve.mjs` (port 4173) lalu `cloudflared tunnel run
mutustudio`, keduanya tanpa jendela.

Alternatif bila punya hak admin:

- `schtasks /Create /TN MutuStudioServer /TR "node ...\scripts\serve.mjs" /SC ONLOGON /RL LIMITED`
  (di mesin ini ditolak tanpa elevasi)
- `cloudflared service install` untuk tunnel sebagai Windows service — perhatikan service berjalan
  sebagai SYSTEM sehingga membaca `C:\Windows\System32\config\systemprofile\.cloudflared`,
  bukan folder user; perlu `--config` eksplisit.

Set juga **Power & sleep → Sleep: Never** saat laptop jadi server.

**Pembagian peran:** semua perintah di atas dijalankan **di laptop ini** oleh Tuan Muda (pemilik).
Klien tidak memasang apa pun — mereka hanya membuka `https://mutustudio.store` di browser.

## 5. Setelan di dashboard (sekali, di luar aplikasi)

| Tempat | Isi |
|---|---|
| Supabase → Authentication → URL Configuration | Site URL: `https://mutustudio.store`; Redirect URLs: `https://mutustudio.store/**` |
| Google Cloud Console → Credentials → API key | Application restrictions: **HTTP referrers** → `mutustudio.store/*`, `*.mutustudio.store/*`. API restrictions: hanya **Google Drive API** |
| Cloudflare → SSL/TLS | Mode **Full (strict)**; Always Use HTTPS **on** |
| Cloudflare → Cache | Biarkan default (jangan cache HTML) |

Tanpa batasan referrer, API key Google bisa dipakai orang lain atas kuota Anda.

## 6. Setelah deploy — urutan cek

1. `https://mutustudio.store/` → beranda, gambar Cloudinary tampil.
2. `https://mutustudio.store/portofolio` dibuka langsung (bukan dari klik) → tidak 404.
3. `https://mutustudio.store/admin` → login admin, ringkasan muncul.
4. `https://mutustudio.store/booking` → pilih tanggal, slot terisi tampak nonaktif; kirim satu
   booking uji dengan kode diskon.
5. Tautan hasil booking dibuka di ponsel → status tampil dan slot itu jadi nonaktif untuk orang lain.
6. Hapus booking uji lewat panel admin.

## Catatan biaya & keandalan

- Cloudflare Tunnel + Cloudflare DNS: gratis. Supabase & Cloudinary: paket gratis.
- Laptop tidur/off = situs mati. Kalau nanti butuh 24/7, pola yang sama bisa dipindah ke VPS:
  cukup salin `dist/` + `scripts/serve.mjs`, lalu arahkan tunnel/nginx ke port yang sama.
- `.env.local` tidak ikut ter-commit (git-ignored). Kalau build di mesin lain, siapkan ulang
  variabelnya dengan nilai yang sama.
