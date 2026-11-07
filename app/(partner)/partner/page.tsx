import type { Metadata } from "next";
import { BadgeApp } from "@/components/atoms/badge-app";
import { ButtonApp } from "@/components/atoms/button-app";
import { getPartnerBookings, getPartnerContext, summarize } from "@/lib/queries/partner";
import { rupiah } from "@/lib/types";

export const metadata: Metadata = { title: "Ringkasan partner — Studioin" };
export const dynamic = "force-dynamic";

export default async function PartnerOverviewPage() {
  const ctx = await getPartnerContext();

  if (!ctx?.studio) {
    return (
      <div className="rounded-xl border border-dashed border-line bg-surface/60 p-8">
        <h1 className="text-[20px] font-extrabold tracking-[-0.02em] text-ink">Studio belum terhubung</h1>
        <p className="mt-2 max-w-[52ch] text-[14px] text-ink-soft">
          Akun ini berstatus partner tapi belum memiliki studio. Hubungkan lewat{" "}
          <code className="rounded bg-surface-muted px-1.5 py-0.5 text-[12.5px]">
            studios.owner_id
          </code>{" "}
          atau hubungi admin Studioin.
        </p>
        <ButtonApp href="/akun" variant="secondary" className="mt-5">
          Kembali ke akun
        </ButtonApp>
      </div>
    );
  }

  const bookings = await getPartnerBookings(ctx.studio.id);
  const stats = summarize(bookings);
  const upcoming = bookings
    .filter((b) => new Date(b.start_at) > new Date() && b.status !== "cancelled")
    .slice(0, 5);

  const cards = [
    { label: "Perlu konfirmasi", value: String(stats.pending), tone: "warning" as const },
    { label: "Terkonfirmasi", value: String(stats.confirmed), tone: "success" as const },
    { label: "Pendapatan tercatat", value: rupiah(stats.revenue), tone: "primary" as const },
    { label: "Rating studio", value: `${ctx.studio.rating_avg} / 5`, tone: "neutral" as const },
  ];

  return (
    <div>
      <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink">Ringkasan</h1>
      <p className="mt-1 text-[14px] text-ink-soft">
        {ctx.studio.name} · {ctx.studio.city} · {stats.total} booking total
      </p>

      <ul className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <li key={c.label} className="rounded-lg border border-line bg-surface p-5">
            <p className="text-[11.5px] font-bold uppercase tracking-[0.06em] text-ink-soft">
              {c.label}
            </p>
            <p className="mt-2 text-[20px] font-extrabold tracking-[-0.02em] text-ink">{c.value}</p>
            <BadgeApp intent={c.tone} size="sm" className="mt-2">
              {c.tone === "warning" ? "butuh aksi" : c.tone === "success" ? "jalan" : "terpantau"}
            </BadgeApp>
          </li>
        ))}
      </ul>

      <section className="mt-8" aria-labelledby="upcoming-title">
        <div className="flex items-end justify-between">
          <h2 id="upcoming-title" className="text-[16px] font-bold tracking-[-0.01em] text-ink">
            Sesi terdekat
          </h2>
          <ButtonApp href="/partner/booking" variant="link" size="sm">
            Semua booking →
          </ButtonApp>
        </div>

        {upcoming.length === 0 ? (
          <p className="mt-3 rounded-lg border border-dashed border-line bg-surface/60 p-5 text-[13.5px] text-ink-soft">
            Belum ada sesi mendatang. Booking baru akan muncul di sini.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {upcoming.map((b) => (
              <li
                key={b.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface p-4"
              >
                <div>
                  <p className="text-[14px] font-bold text-ink">
                    {new Intl.DateTimeFormat("id-ID", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      hour: "2-digit",
                      minute: "2-digit",
                    }).format(new Date(b.start_at))}{" "}
                    WIB
                  </p>
                  <p className="text-[12.5px] text-ink-soft">
                    {b.code} · {b.packages && !Array.isArray(b.packages) ? b.packages.name : "Paket"}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <BadgeApp intent={b.status === "pending" ? "warning" : "success"} size="sm">
                    {b.status}
                  </BadgeApp>
                  <span className="text-[13.5px] font-bold text-ink">{rupiah(b.total_price)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
