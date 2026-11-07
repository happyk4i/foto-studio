import type { Metadata } from "next";
import { Eyebrow } from "@/components/atoms/eyebrow";
import { SectionHeading } from "@/components/atoms/section-heading";
import { FeaturedStudios } from "@/components/organisms/featured-studios";
import { listStudios } from "@/lib/queries/studios";
import type { FilterValue, SessionType } from "@/lib/types";

const VALID: SessionType[] = ["Prewedding", "Wisuda", "Keluarga", "Produk"];

export const metadata: Metadata = {
  title: "Cari Studio — Studioin",
  description: "Bandingkan studio foto terverifikasi berdasarkan jenis sesi, kota, dan harga.",
};

export default async function StudioListPage({
  searchParams,
}: {
  searchParams: Promise<{ tipe?: string }>;
}) {
  const { tipe } = await searchParams;
  const type = VALID.find((v) => v.toLowerCase() === (tipe ?? "").toLowerCase());
  const studios = await listStudios(type);

  return (
    <div className="section">
      <div className="wrap">
        <Eyebrow>Katalog studio</Eyebrow>
        <SectionHeading as="h1" size="lg" className="mt-3 max-w-[24ch]">
          {type ? `Studio untuk ${type.toLowerCase()}` : "Semua studio terverifikasi"}
        </SectionHeading>
        <p className="mt-3 max-w-[52ch] text-[15px] leading-relaxed text-ink-soft">
          Harga yang tampil adalah harga mulai per sesi. Klik kartu untuk melihat paket, fasilitas,
          dan jadwal yang tersedia.
        </p>
      </div>

      <FeaturedStudios
        studios={studios}
        initialFilter={(type ?? "Semua") as FilterValue}
      />
    </div>
  );
}
