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

- Foto memakai Unsplash (lisensi bebas) — ganti dengan aset klien di `components/media.ts`.
- `next/font/google` gagal di build offline; font diunduh sekali dan di-host lokal.
- Filter studio: sampel data 6 studio di `components/Studios.tsx`; state loading disimulasikan 420 ms.
