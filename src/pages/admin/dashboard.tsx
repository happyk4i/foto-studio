import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { summarize, useBookings, usePayments } from "@/hooks/use-admin";
import { STATUS_LABEL } from "@/lib/types";
import { jam, rupiah, tanggalSingkat } from "@/lib/utils";

export function AdminDashboard() {
  const { data: bookings = [] } = useBookings();
  const { data: payments = [] } = usePayments();
  const stats = summarize(bookings, payments);

  const maxMonth = Math.max(1, ...stats.months.map((m) => m.amount));
  const needAction = bookings
    .filter((b) => b.status === "pending" || (b.status !== "cancelled" && (stats.paidByBooking.get(b.id) ?? 0) < b.total_price))
    .slice(0, 5);

  const cards = [
    { label: "Pendapatan bulan ini", value: rupiah(stats.revenueThisMonth), highlight: true },
    { label: "Total diterima", value: rupiah(stats.received) },
    { label: "Belum dibayar", value: rupiah(stats.outstanding) },
    { label: "Booking bulan ini", value: String(stats.bookingsThisMonth) },
    { label: "Menunggu konfirmasi", value: String(stats.pending) },
  ];

  return (
    <div>
      <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink">Ringkasan</h1>
      <p className="mt-1 text-[14px] text-ink-soft">
        Pendapatan dihitung dari pembayaran yang benar-benar dicatat.
      </p>

      <ul className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => (
          <li key={card.label} className="rounded-lg border border-line bg-surface p-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink-soft">{card.label}</p>
            <p
              className={`mt-2 text-[18px] font-extrabold tracking-[-0.02em] ${
                card.highlight ? "text-primary" : "text-ink"
              }`}
            >
              {card.value}
            </p>
          </li>
        ))}
      </ul>

      <section className="mt-8" aria-labelledby="tren">
        <div className="flex items-end justify-between">
          <h2 id="tren" className="text-[16px] font-bold tracking-[-0.01em] text-ink">
            Pendapatan 6 bulan terakhir
          </h2>
          <Link to="/admin/pendapatan" className="text-[12.5px] font-bold text-primary">
            Laporan →
          </Link>
        </div>
        <ul className="mt-3 flex items-end gap-3 rounded-lg border border-line bg-surface p-5">
          {stats.months.map((month) => (
            <li key={month.key} className="flex flex-1 flex-col items-center gap-2">
              <span className="text-[11px] font-bold text-ink">{month.amount ? rupiah(month.amount) : ""}</span>
              <span
                className="w-full rounded-t bg-primary/85"
                style={{ height: `${Math.max(4, Math.round((month.amount / maxMonth) * 110))}px` }}
                aria-hidden="true"
              />
              <span className="text-[11px] text-ink-soft">{month.label}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="tindak">
          <div className="flex items-end justify-between">
            <h2 id="tindak" className="text-[16px] font-bold tracking-[-0.01em] text-ink">
              Perlu ditindak
            </h2>
            <Link to="/admin/booking" className="text-[12.5px] font-bold text-primary">
              Semua booking →
            </Link>
          </div>
          {needAction.length === 0 ? (
            <p className="mt-3 rounded-lg border border-dashed border-line bg-surface/60 p-5 text-[13.5px] text-ink-soft">
              Tidak ada yang menunggu.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {needAction.map((booking) => {
                const paid = stats.paidByBooking.get(booking.id) ?? 0;
                return (
                  <li key={booking.id} className="rounded-lg border border-line bg-surface p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-[13px] font-bold text-ink">
                          {booking.code} · {booking.customer_name}
                        </p>
                        <p className="text-[12px] text-ink-soft">
                          {tanggalSingkat(booking.start_at)} {jam(booking.start_at)} · {booking.service_slug}
                        </p>
                      </div>
                      <Badge intent={booking.status === "pending" ? "warning" : "danger"} size="sm">
                        {booking.status === "pending" ? "konfirmasi" : `sisa ${rupiah(booking.total_price - paid)}`}
                      </Badge>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section aria-labelledby="trx">
          <div className="flex items-end justify-between">
            <h2 id="trx" className="text-[16px] font-bold tracking-[-0.01em] text-ink">
              Pembayaran terbaru
            </h2>
            <Link to="/admin/transaksi" className="text-[12.5px] font-bold text-primary">
              Semua transaksi →
            </Link>
          </div>
          {payments.length === 0 ? (
            <p className="mt-3 rounded-lg border border-dashed border-line bg-surface/60 p-5 text-[13.5px] text-ink-soft">
              Belum ada pembayaran.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {payments.slice(0, 5).map((payment) => {
                const booking = bookings.find((b) => b.id === payment.booking_id);
                return (
                  <li
                    key={payment.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-line bg-surface p-3"
                  >
                    <div>
                      <p className="text-[13px] font-bold text-ink">{rupiah(payment.amount)}</p>
                      <p className="text-[12px] text-ink-soft">
                        {booking?.code ?? "—"} · {tanggalSingkat(payment.paid_at)}
                      </p>
                    </div>
                    <Badge intent="soft" size="sm">
                      {payment.method}
                    </Badge>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <p className="mt-8 text-[12.5px] text-ink-soft">
        Status booking: {STATUS_LABEL.pending} → {STATUS_LABEL.confirmed} → {STATUS_LABEL.completed}.
      </p>
    </div>
  );
}
