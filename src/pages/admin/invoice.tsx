import { useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useBookings, usePayments } from "@/hooks/use-admin";
import { useSettings } from "@/hooks/use-settings";
import { METHOD_LABEL, STATUS_LABEL } from "@/lib/types";
import { jam, rupiah, tanggal } from "@/lib/utils";

export function AdminInvoice() {
  const { kode = "" } = useParams();
  const { data: bookings = [] } = useBookings();
  const { data: payments = [] } = usePayments();
  const { settings } = useSettings();

  const booking = bookings.find((item) => item.code === kode.toUpperCase());

  if (!booking) {
    return (
      <p className="rounded-lg border border-dashed border-line bg-surface/60 p-6 text-[13.5px] text-ink-soft">
        Invoice {kode} tidak ditemukan.
      </p>
    );
  }

  const paid = payments
    .filter((payment) => payment.booking_id === booking.id)
    .reduce((sum, payment) => sum + payment.amount, 0);

  return (
    <div className="max-w-[720px]">
      <div className="flex items-center justify-between gap-3 print:hidden">
        <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink">Invoice</h1>
        <Button size="sm" variant="secondary" onClick={() => window.print()}>
          Cetak / PDF
        </Button>
      </div>

      <article className="mt-4 rounded-lg border border-line bg-surface p-6 print:border-0">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
          <div>
            <p className="text-[16px] font-extrabold tracking-[-0.02em] text-ink">{settings.name}</p>
            <p className="text-[12px] text-ink-soft">{settings.address}</p>
            <p className="text-[12px] text-ink-soft">
              {settings.phone} · {settings.instagram}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink-soft">Invoice</p>
            <p className="text-[15px] font-extrabold text-ink">{booking.code}</p>
            <p className="text-[12px] text-ink-soft">Dibuat {tanggal(booking.created_at)}</p>
          </div>
        </header>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink-soft">Ditagihkan kepada</p>
            <p className="mt-1 text-[13.5px] font-semibold text-ink">{booking.customer_name}</p>
            <p className="text-[12.5px] text-ink-soft">{booking.customer_phone}</p>
          </div>
          <div className="sm:text-right">
            <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink-soft">Jadwal sesi</p>
            <p className="mt-1 text-[13.5px] font-semibold text-ink">
              {tanggal(booking.start_at)} · {jam(booking.start_at)}–{jam(booking.end_at)} WIB
            </p>
            <p className="text-[12.5px] capitalize text-ink-soft">
              {booking.service_slug} · status {STATUS_LABEL[booking.status].toLowerCase()}
            </p>
          </div>
        </div>

        <table className="mt-5 w-full border-collapse text-[13px]">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-[0.06em] text-ink-soft">
              <th className="border-b border-line pb-2">Item</th>
              <th className="border-b border-line pb-2 text-center">Qty</th>
              <th className="border-b border-line pb-2 text-right">Harga</th>
              <th className="border-b border-line pb-2 text-right">Jumlah</th>
            </tr>
          </thead>
          <tbody>
            {booking.items.map((item, index) => (
              <tr key={`${item.name}-${index}`}>
                <td className="border-b border-line/60 py-2 text-ink">{item.name}</td>
                <td className="border-b border-line/60 py-2 text-center text-ink-soft">{item.qty}</td>
                <td className="border-b border-line/60 py-2 text-right text-ink-soft">{rupiah(item.price)}</td>
                <td className="border-b border-line/60 py-2 text-right text-ink">{rupiah(item.price * item.qty)}</td>
              </tr>
            ))}
            <tr>
              <td colSpan={3} className="pt-3 text-right text-ink-soft">
                Subtotal
              </td>
              <td className="pt-3 text-right text-ink">{rupiah(booking.subtotal)}</td>
            </tr>
            {booking.discount_amount > 0 && (
              <tr>
                <td colSpan={3} className="text-right text-success">
                  Diskon
                  {booking.discount_kind === "percent" ? ` ${booking.discount_value}%` : ""}
                  {booking.discount_note ? ` · ${booking.discount_note}` : ""}
                </td>
                <td className="text-right font-semibold text-success">
                  −{rupiah(booking.discount_amount)}
                </td>
              </tr>
            )}
            <tr>
              <td colSpan={3} className="pt-1 text-right font-bold text-ink">
                Total
              </td>
              <td className="pt-1 text-right font-extrabold text-ink">{rupiah(booking.total_price)}</td>
            </tr>
            <tr>
              <td colSpan={3} className="text-right text-ink-soft">
                Dibayar
              </td>
              <td className="text-right text-ink">{rupiah(paid)}</td>
            </tr>
            <tr>
              <td colSpan={3} className="text-right font-bold text-ink">
                Sisa
              </td>
              <td className="text-right font-extrabold text-primary">
                {rupiah(Math.max(0, booking.total_price - paid))}
              </td>
            </tr>
          </tbody>
        </table>

        {payments.filter((payment) => payment.booking_id === booking.id).length > 0 && (
          <div className="mt-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink-soft">Riwayat pembayaran</p>
            <ul className="mt-1.5 space-y-1 text-[12.5px]">
              {payments
                .filter((payment) => payment.booking_id === booking.id)
                .map((payment) => (
                  <li key={payment.id} className="flex justify-between gap-3 text-ink-soft">
                    <span>
                      {tanggal(payment.paid_at)} · {METHOD_LABEL[payment.method]}
                      {payment.note ? ` · ${payment.note}` : ""}
                    </span>
                    <span className="font-semibold text-ink">{rupiah(payment.amount)}</span>
                  </li>
                ))}
            </ul>
          </div>
        )}

        {booking.notes && (
          <p className="mt-5 rounded-[var(--radius-md)] bg-surface-muted/60 p-3 text-[12.5px] text-ink-soft">
            Catatan: {booking.notes}
          </p>
        )}

        <p className="mt-6 border-t border-line pt-3 text-[11.5px] text-ink-soft">
          Terima kasih. Invoice ini dibuat otomatis oleh sistem {settings.name}.
        </p>
      </article>
    </div>
  );
}
