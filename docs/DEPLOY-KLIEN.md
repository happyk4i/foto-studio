# Deploy ke laptop klien

Situs ini statis. "Pindah ke laptop klien" = memindahkan **runtime** (folder `dist/` + server kecil
+ koneksi tunnel), bukan mengubah kode. Tidak ada database yang perlu dipindah: data tetap di
Supabase Cloud, gambar tetap di Cloudinary.

## Ringkas arsitektur setelah pindah

```
Pengunjung → Cloudflare (mutustudio.store) → Tunnel "mutustudio-klien" → laptop klien:4173 → dist/
```

Hanya **satu** komputer yang boleh melayani domain ini. Setelah laptop klien terbukti jalan,
tunnel di laptop lama harus dimatikan.

## A. Siapkan paket (di laptop pemilik)

```bash
npm run build                      # dist/ terbaru
# paket: dist/ + scripts/serve.mjs + scripts/start-mutu.vbs + cloudflared/config.yml
#        + cloudflared/<id-tunnel-klien>.json + .env.local + PANDUAN.txt
```

Urutan pembuatan tunnel khusus klien (sekali):

```powershell
cloudflared tunnel create mutustudio-klien
# kredensial tertulis di %USERPROFILE%\.cloudflared\<id>.json → salin ke paket
```

`config.yml` untuk paket:

```yaml
tunnel: <id-tunnel-klien>
credentials-file: C:\mutustudio\cloudflared\<id-tunnel-klien>.json
ingress:
  - hostname: mutustudio.store
    service: http://localhost:4173
  - hostname: www.mutustudio.store
    service: http://localhost:4173
  - service: http_status:404
```

Validasi tanpa menyambung: `cloudflared --config config.yml tunnel ingress validate` → `OK`.

## B. Di laptop klien (Windows)

Klien memakai Windows. Semua langkah di bawah lewat Command Prompt biasa; tidak perlu admin
kecuali bila memasang `cloudflared` sebagai service.

1. **Node.js LTS** — <https://nodejs.org> (Windows Installer).
2. **cloudflared** — unduh `cloudflared-windows-amd64.exe`, simpan sebagai
   `C:\cloudflared\cloudflared.exe`.
3. Ekstrak paket ke `C:\mutustudio`.
4. Uji server lokal:
   ```
   cd C:\mutustudio
   node scripts\serve.mjs
   ```
   buka <http://localhost:4173> → beranda harus tampil. `Ctrl+C` untuk berhenti.
5. Jalankan tunnel:
   ```
   C:\cloudflared\cloudflared.exe tunnel run --config C:\mutustudio\cloudflared\config.yml
   ```
6. Pasang autostart: `scripts\start-mutu.vbs` → salin ke
   `%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup`.
7. Power & sleep → **Never**; laptop klien wajib menyala.

Laporan balik dari klien (3 perintah, hasil diharapkan `v20+`, `cloudflared version …`, `200`):

```
node -v
C:\cloudflared\cloudflared.exe --version
curl -o NUL -w "%{http_code}" http://localhost:4173
```

## C. Saklar DNS (dari laptop pemilik, setelah B selesai)

Belum ada trafik yang pindah sampai langkah ini dijalankan:

```bash
node scripts/saklar-klien.mjs            # pindah ke laptop klien
node scripts/saklar-klien.mjs --balik    # kembalikan ke laptop pemilik
```

Skrip memakai **UUID** tunnel (nama dicocokkan prefix oleh `cloudflared`, jadi
`mutustudio-klien` bisa salah dianggap `mutustudio`), menolak memindah bila tunnel tujuan belum
punya konektor, dan membalikkan sendiri kalau situs tidak merespons setelah dipindah.

Lalu di laptop lama:

```powershell
cloudflared tunnel cleanup mutustudio
```

dan hapus `start-mutu.vbs` dari folder Startup laptop lama supaya tidak hidup lagi saat boot.

Kalau ingin balik lagi ke laptop pemilik: ulangi `route dns --overwrite-dns` ke tunnel `mutustudio`.

## D. Checklist setelah pindah

| Cek | Harapan |
| --- | --- |
| `https://mutustudio.store/` | 200, gambar Cloudinary tampil |
| `https://mutustudio.store/admin` | login admin, ringkasan muncul |
| `https://mutustudio.store/booking/<kode>` | status booking tampil (bukan 404) |
| `https://mutustudio.store/seleksi/<kode>` | gerbang PIN tampil |
| Matikan laptop klien | situs **mati** (bukti tunnel benar-benar dilayani laptop klien, bukan laptop lama) |

## E. Yang perlu dipahami klien

- Kredensial tunnel ada di laptopnya. Siapa pun yang memegang file JSON itu bisa menyambung ke
  tunnel tersebut — perlakukan sebagai rahasia.
- Laptop tidur/off = situs mati. Tidak ada CDN salinan; Cloudflare hanya meneruskan.
- Mengubah harga/paket/foto lewat panel admin **tidak** perlu build ulang. Build ulang hanya untuk
  perubahan kode atau teks situs, dan butuh `.env.local` (sudah disertakan di paket).
