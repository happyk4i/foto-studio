import type { Metadata } from "next";
import { BadgeApp } from "@/components/atoms/badge-app";
import { ButtonApp } from "@/components/atoms/button-app";
import {
  adminStats,
  listAdminBookings,
  listAdminPayments,
  revenueReport,
} from "@/lib/queries/admin";
import { rupiah } from "@/lib/types";

export const metadata: Metadata = { title: "Ringkasan — Studioin Admin" };
export const dynamic = "force-dynamic";

const MONTH_LABEL = new Intl.DateTimeFormat("id-ID", { month: "short", year: "2-digit" });
const fmtDate = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short" });

export default async function AdminDashboardPage() {
  const [stats, bookings, payments, report] = await Promise.all([
    adminStats(),
    listAdminBookings(),
    listAdminPayments(),
    revenueReport(),
  ]);

  const outstanding = Math.max(0, stats.billed - stats.revenueTotal);
  const maxMonth = Math.max(1, ...report.months.map((m) => m.amount));
  const needAction = bookings
    .filter((b) => b.status === "pending" || (b.payment_status !== "paid" && b.status !== "cancelled"))
    .slice(0, 5);

  const cards = [
    { label: "Pendapatan bulan ini", value: rupiah(stats.revenueThisMonth), highlight: true },
    { label: "Total diterima", value: rupiah(stats.revenueTotal) },
    { label: "Tagihan belum dibayar", value: rupiah(outstanding) },
    { label: "Booking bulan ini", value: String(stats.bookingThisMonth) },
    { label: "Menunggu konfirmasi", value: String(stats.bookingPending) },
  ];

  return (
    <div>
      <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink">Ringkasan</h1>
      <p className="mt-1 text-[14px] text-ink-soft">
        Pendapatan dihitung dari transaksi yang benar-benar dicatat, bukan dari nilai booking.
      </p>

      <ul className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => (
          <li key={card.label} className="rounded-lg border border-line bg-surface p-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink-soft">
              {card.label}
            </p>
            <p
              className={`mt-2 text-[19px] font-extrabold tracking-[-0.02em] ${
                card.highlight ? "text-primary" : "text-ink"
              }`}
            >
              {card.value}
            </p>
          </li>
        ))}
      </ul>

      <section className="mt-8" aria-labelledby="tren-title">
        <div className="flex items-end justify-between">
          <h2 id="tren-title" className="text-[16px] font-bold tracking-[-0.01em] text-ink">
            Pendapatan 6 bulan terakhir
          </h2>
          <ButtonApp href="/admin/pendapatan" variant="link" size="sm">
            Laporan lengkap →
          </ButtonApp>
        </div>

        {report.months.length === 0 ? (
          <p className="mt-3 rounded-lg border border-dashed border-line bg-surface/60 p-5 text-[13.5px] text-ink-soft">
            Belum ada transaksi. Catat pembayaran dari halaman Booking.
          </p>
        ) : (
          <ul className="mt-4 flex items-end gap-3 rounded-lg border border-line bg-surface p-5">
            {report.months.map((month) => (
                <li key={month.month} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-[11.5px] font-bold text-ink">{rupiah(month.amount)}</span>
                  <span
                    className="w-full rounded-t bg-primary/85"
                    style={{ height: `${Math.max(6, Math.round((month.amount / maxMonth) * 120))}px` }}
                    aria-hidden="true"
                  />
                  <span className="text-[11px] text-ink-soft">
                    {MONTH_LABEL.format(new Date(`${month.month}-01T00:00:00`))}
                  </span>
                </li>
              ))}
          </ul>
        )}
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="tindak-title">
          <div className="flex items-end justify-between">
            <h2 id="tindak-title" className="text-[16px] font-bold tracking-[-0.01em] text-ink">
              Perlu ditindak
            </h2>
            <ButtonApp href="/admin/booking" variant="link" size="sm">
              Semua booking →
            </ButtonApp>
          </div>
          {needAction.length === 0 ? (
            <p className="mt-3 rounded-lg border border-dashed border-line bg-surface/60 p-5 text-[13.5px] text-ink-soft">
              Tidak ada booking yang menunggu tindakan.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {needAction.map((booking) => (
                <li key={booking.id} className="rounded-lg border border-line bg-surface p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-[13px] font-bold text-ink">{booking.code}</p>
                      <p className="text-[12px] text-ink-soft">
                        {fmtDate.format(new Date(booking.start_at))} · {booking.studio?.name} ·{" "}
                        {booking.customer?.name}
                      </p>
                    </div>
                    <BadgeApp intent={booking.status === "pending" ? "warning" : "danger"} size="sm">
                      {booking.status === "pending" ? "perlu konfirmasi" : "belum lunas"}
                    </BadgeApp>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="trx-title">
          <div className="flex items-end justify-between">
            <h2 id="trx-title" className="text-[16px] font-bold tracking-[-0.01em] text-ink">
              Transaksi terbaru
            </h2>
            <ButtonApp href="/admin/transaksi" variant="link" size="sm">
              Semua transaksi →
            </ButtonApp>
          </div>
          {payments.length === 0 ? (
            <p className="mt-3 rounded-lg border border-dashed border-line bg-surface/60 p-5 text-[13.5px] text-ink-soft">
              Belum ada transaksi tercatat.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {payments.slice(0, 5).map((payment) => (
                <li
                  key={payment.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-line bg-surface p-3"
                >
                  <div>
                    <p className="text-[13px] font-bold text-ink">{rupiah(payment.amount)}</p>
                    <p className="text-[12px] text-ink-soft">
                      {payment.bookingCode} · {fmtDate.format(new Date(payment.paid_at))}
                    </p>
                  </div>
                  <BadgeApp intent="soft" size="sm">
                    {payment.method}
                  </BadgeApp>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
