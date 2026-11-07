"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { IMG, photo } from "./media";

type Category = "Semua" | "Prewedding" | "Wisuda" | "Keluarga" | "Produk";

const FILTERS: Category[] = ["Semua", "Prewedding", "Wisuda", "Keluarga", "Produk"];

type Studio = {
  name: string;
  city: string;
  price: string;
  category: Exclude<Category, "Semua">;
  rating: string;
  reviews: number;
  chips: string[];
  img: string;
  alt: string;
};

const STUDIOS: Studio[] = [
  {
    name: "Studio Senja",
    city: "Jakarta Selatan",
    price: "Rp350.000",
    category: "Prewedding",
    rating: "4,9",
    reviews: 128,
    chips: ["Natural light", "Makeup room", "Parkir"],
    img: IMG.prewedding,
    alt: "Pasangan pengantin berpose di area upacara penuh dekorasi bunga",
  },
  {
    name: "Ruang Putih",
    city: "Bandung",
    price: "Rp275.000",
    category: "Wisuda",
    rating: "4,8",
    reviews: 94,
    chips: ["Backdrop polos", "Properti toga", "AC"],
    img: IMG.grads,
    alt: "Wisudawan merayakan kelulusan di halaman kampus",
  },
  {
    name: "Rumah Cahaya",
    city: "Yogyakarta",
    price: "Rp300.000",
    category: "Keluarga",
    rating: "4,9",
    reviews: 156,
    chips: ["Ruang keluarga", "Natural light", "Parkir"],
    img: IMG.familyField,
    alt: "Keluarga berjalan bergandengan di padang rumput",
  },
  {
    name: "Lensa Pagi",
    city: "Surabaya",
    price: "Rp320.000",
    category: "Produk",
    rating: "4,7",
    reviews: 62,
    chips: ["Meja produk", "Softbox", "Edit basic"],
    img: IMG.watch,
    alt: "Foto produk jam tangan dengan latar terang di Lensa Pagi",
  },
  {
    name: "Studio Kayu",
    city: "Semarang",
    price: "Rp295.000",
    category: "Prewedding",
    rating: "4,8",
    reviews: 71,
    chips: ["Set kayu", "Makeup room", "WiFi"],
    img: IMG.chairs,
    alt: "Dua kursi berdekorasi bunga di area terbuka",
  },
  {
    name: "Cahaya Lembut",
    city: "Denpasar",
    price: "Rp265.000",
    category: "Wisuda",
    rating: "4,6",
    reviews: 58,
    chips: ["Backdrop linen", "Natural light", "Parkir"],
    img: IMG.beach,
    alt: "Tiga orang berjalan di tepi pantai saat sesi foto",
  },
];

function Pin() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="12" cy="10" r="2.4" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function Star() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="m12 3.5 2.6 5.5 6 .8-4.4 4.2 1.1 5.9L12 17.1l-5.3 2.8 1.1-5.9L3.4 9.8l6-.8L12 3.5Z" />
    </svg>
  );
}

function StudioCard({ s }: { s: Studio }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-lg border border-line bg-surface transition-all duration-200 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[var(--shadow-float)]">
      <div className="relative overflow-hidden">
        <img
          src={photo(s.img, 800)}
          alt={s.alt}
          width={800}
          height={600}
          loading="lazy"
          className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute left-3 top-3 rounded-full bg-surface/95 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.06em] text-primary backdrop-blur-sm">
          {s.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-[17px] font-bold leading-tight tracking-[-0.01em]">
              <a href="#studio" className="after:absolute after:inset-0 after:content-['']">
                {s.name}
              </a>
            </h3>
            <p className="mt-1 flex items-center gap-1 text-[13px] text-ink-soft">
              <Pin />
              {s.city}
            </p>
          </div>
          <p className="flex shrink-0 items-center gap-1 text-[13px] font-bold">
            <span className="text-warning">
              <Star />
            </span>
            {s.rating}
            <span className="font-normal text-ink-soft">({s.reviews})</span>
          </p>
        </div>

        <ul className="mt-4 flex flex-wrap gap-1.5">
          {s.chips.map((c) => (
            <li
              key={c}
              className="rounded-full border border-line bg-surface-muted/60 px-2.5 py-1 text-[11.5px] font-semibold text-ink-soft"
            >
              {c}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-line pt-4 md:mt-5">
          <p className="text-[13px] text-ink-soft">
            Mulai{" "}
            <span className="block text-[18px] font-extrabold tracking-[-0.02em] text-ink">
              {s.price}
              <span className="text-[12px] font-medium text-ink-soft"> / sesi</span>
            </span>
          </p>
          <span className="pb-1 text-[13px] font-bold text-primary transition-colors group-hover:text-primary-hover">
            Lihat detail →
          </span>
        </div>
      </div>
    </article>
  );
}

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-surface">
      <div className="skeleton aspect-[4/3] w-full" />
      <div className="space-y-3 p-5">
        <div className="skeleton h-4 w-2/3 rounded" />
        <div className="skeleton h-3 w-1/3 rounded" />
        <div className="flex gap-2 pt-2">
          <div className="skeleton h-6 w-20 rounded-full" />
          <div className="skeleton h-6 w-16 rounded-full" />
          <div className="skeleton h-6 w-14 rounded-full" />
        </div>
        <div className="skeleton mt-5 h-9 w-1/2 rounded" />
      </div>
    </div>
  );
}

export default function Studios() {
  const [filter, setFilter] = useState<Category>("Semua");
  const [loading, setLoading] = useState(false);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 420);
    return () => clearTimeout(t);
  }, [filter]);

  const list = useMemo(
    () => (filter === "Semua" ? STUDIOS : STUDIOS.filter((s) => s.category === filter)),
    [filter],
  );

  return (
    <section id="studio" className="section" aria-labelledby="studio-title">
      <div className="wrap">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">Studio pilihan</p>
            <h2
              id="studio-title"
              className="mt-3 max-w-[22ch] font-serif text-[clamp(2rem,4vw,3.25rem)] font-normal leading-[1.1] text-ink"
            >
              Tempat yang siap membuat fotomu lebih berarti.
            </h2>
          </div>
          <p className="max-w-[34ch] text-[14.5px] leading-relaxed text-ink-soft">
            Setiap studio sudah dicek lokasi, fasilitas, dan paketnya. Harga yang tertera adalah
            harga mulai, tanpa biaya tersembunyi.
          </p>
        </div>

        {/* Filters — horizontally scrollable on mobile */}
        <div className="mt-7 -mx-5 overflow-x-auto px-5 no-scrollbar md:mx-0 md:px-0">
          <div role="group" aria-label="Filter kategori studio" className="flex w-max gap-2 md:w-auto md:flex-wrap">
            {FILTERS.map((f) => {
              const active = f === filter;
              return (
                <button
                  key={f}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(f)}
                  className={`flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-[13px] font-semibold transition-all duration-150 ${
                    active
                      ? "border-primary bg-primary text-on-primary shadow-[var(--shadow-float)]"
                      : "border-line bg-surface text-ink-soft hover:border-ink/20 hover:text-ink"
                  }`}
                >
                  {active && (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="m5 12.5 4.5 4.5L19 7.5"
                        stroke="currentColor"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                  {f}
                </button>
              );
            })}
          </div>
        </div>

        <p aria-live="polite" className="mt-4 text-[13px] text-ink-soft">
          {loading
            ? "Memuat studio…"
            : `${list.length} studio${filter === "Semua" ? " terverifikasi" : ` untuk ${filter}`}`}
        </p>

        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {loading
            ? Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)
            : list.map((s) => <StudioCard key={s.name} s={s} />)}

          {!loading && list.length === 0 && (
            <div className="col-span-full rounded-lg border border-dashed border-line bg-surface/60 px-6 py-14 text-center">
              <p className="mx-auto grid size-12 place-items-center rounded-full bg-surface-muted text-primary">
                <Pin />
              </p>
              <h3 className="mt-4 text-[17px] font-bold">Belum ada studio untuk kategori ini</h3>
              <p className="mx-auto mt-1 max-w-[38ch] text-[14px] text-ink-soft">
                Coba kategori lain, atau lihat semua studio yang tersedia di kotamu.
              </p>
              <button
                type="button"
                onClick={() => setFilter("Semua")}
                className="mt-5 inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-[13px] font-bold text-on-primary transition-colors hover:bg-primary-hover"
              >
                Lihat semua studio
              </button>
            </div>
          )}
        </div>

        <div className="mt-8 text-center">
          <a
            href="#studio"
            className="inline-flex min-h-11 items-center gap-2 text-[14px] font-bold text-primary underline decoration-primary/30 underline-offset-4 transition-colors hover:decoration-primary"
          >
            Lihat semua studio
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </section>
  );
}
