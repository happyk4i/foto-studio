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
