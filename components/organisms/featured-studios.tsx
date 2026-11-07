"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ButtonApp } from "@/components/atoms/button-app";
import { Eyebrow } from "@/components/atoms/eyebrow";
import { FilterPill } from "@/components/atoms/filter-pill";
import { SectionHeading } from "@/components/atoms/section-heading";
import { StudioCard } from "@/components/molecules/studio-card";
import type { FilterValue, Studio } from "@/lib/types";

const FILTERS: FilterValue[] = ["Semua", "Prewedding", "Wisuda", "Keluarga", "Produk"];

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

type FeaturedStudiosProps = {
  studios: Studio[];
  initialFilter?: FilterValue;
  isLoading?: boolean;
};

export function FeaturedStudios({
  studios,
  initialFilter = "Semua",
  isLoading = false,
}: FeaturedStudiosProps) {
  const [filter, setFilter] = useState<FilterValue>(initialFilter);
  const [pending, setPending] = useState(false);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setPending(true);
    const t = setTimeout(() => setPending(false), 420);
    return () => clearTimeout(t);
  }, [filter]);

  const list = useMemo(
    () => (filter === "Semua" ? studios : studios.filter((s) => s.type === filter)),
    [filter, studios],
  );

  const loading = pending || isLoading;

  return (
    <section id="studio" className="section" aria-labelledby="studio-title">
      <div className="wrap">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <Eyebrow>Studio pilihan</Eyebrow>
            <SectionHeading id="studio-title" className="mt-3 max-w-[22ch]">
              Tempat yang siap membuat fotomu lebih berarti.
            </SectionHeading>
          </div>
          <p className="max-w-[34ch] text-[14.5px] leading-relaxed text-ink-soft">
            Setiap studio sudah dicek lokasi, fasilitas, dan paketnya. Harga yang tertera adalah
            harga mulai, tanpa biaya tersembunyi.
          </p>
        </div>

        <div className="mt-7 -mx-5 overflow-x-auto px-5 no-scrollbar md:mx-0 md:px-0">
          <div
            role="group"
            aria-label="Filter kategori studio"
            className="flex w-max gap-2 md:w-auto md:flex-wrap"
          >
            {FILTERS.map((f) => (
              <FilterPill key={f} active={f === filter} onClick={() => setFilter(f)}>
                {f}
              </FilterPill>
            ))}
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
            : list.map((s) => (
                <StudioCard key={s.slug} studio={s} href={`/studio/${s.slug}`} featured />
              ))}

          {!loading && list.length === 0 && (
            <div className="col-span-full rounded-lg border border-dashed border-line bg-surface/60 px-6 py-14 text-center">
              <h3 className="text-[17px] font-bold">Belum ada studio untuk kategori ini</h3>
              <p className="mx-auto mt-1 max-w-[38ch] text-[14px] text-ink-soft">
                Coba kategori lain, atau lihat semua studio yang tersedia di kotamu.
              </p>
              <ButtonApp onClick={() => setFilter("Semua")} size="md" className="mt-5">
                Lihat semua studio
              </ButtonApp>
            </div>
          )}
        </div>

        <div className="mt-8 text-center">
          <ButtonApp href="/studio" variant="link" size="md">
            Lihat semua studio
            <span aria-hidden="true">→</span>
          </ButtonApp>
        </div>
      </div>
    </section>
  );
}
