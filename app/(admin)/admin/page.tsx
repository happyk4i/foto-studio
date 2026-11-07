import type { Metadata } from "next";
import { AdminStudioTable } from "@/components/molecules/admin-studio-table";
import { adminStats, listAdminStudios } from "@/lib/queries/admin";
import { rupiah } from "@/lib/types";

export const metadata: Metadata = { title: "Panel admin — Studioin" };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [studios, stats] = await Promise.all([listAdminStudios(), adminStats()]);

  const cards = [
    { label: "Studio tayang", value: `${stats.studioPublished} / ${stats.studioTotal}` },
    { label: "Booking masuk", value: String(stats.bookingTotal) },
    { label: "Menunggu konfirmasi", value: String(stats.bookingPending) },
    { label: "Nilai booking tercatat", value: rupiah(stats.revenue) },
    { label: "Ulasan disembunyikan", value: `${stats.reviewHidden} / ${stats.reviewTotal}` },
  ];

  return (
    <div>
      <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink">Panel admin</h1>
      <p className="mt-1 text-[14px] text-ink-soft">
        Semua studio, apa pun pemiliknya. Menurunkan status ke <strong>draft</strong> langsung
        menghilangkan studio dari katalog publik.
      </p>

      <ul className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => (
          <li key={card.label} className="rounded-lg border border-line bg-surface p-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink-soft">
              {card.label}
            </p>
            <p className="mt-2 text-[18px] font-extrabold tracking-[-0.02em] text-ink">{card.value}</p>
          </li>
        ))}
      </ul>

      <h2 className="mt-8 text-[16px] font-bold tracking-[-0.01em] text-ink">
        Studio ({studios.length})
      </h2>
      <div className="mt-3">
        <AdminStudioTable studios={studios} />
      </div>
    </div>
  );
}
