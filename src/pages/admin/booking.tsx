import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { summarize, useBookings, usePayments } from "@/hooks/use-admin";
import { setBookingStatus } from "@/lib/queries";
import { STATUS_INTENT, STATUS_LABEL, type BookingStatus } from "@/lib/types";
import { jam, rupiah, tanggalSingkat } from "@/lib/utils";
import { DiscountDialog } from "./discount-dialog";
import { PaymentDialog } from "./payment-dialog";

const FILTERS: { value: "all" | BookingStatus; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "pending", label: "Menunggu" },
  { value: "confirmed", label: "Terkonfirmasi" },
  { value: "completed", label: "Selesai" },
  { value: "cancelled", label: "Dibatalkan" },
];

export function AdminBooking() {
  const { data: bookings = [] } = useBookings();
  const { data: payments = [] } = usePayments();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<"all" | BookingStatus>("all");

  const stats = summarize(bookings, payments);

  const mutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: BookingStatus }) => setBookingStatus(id, status),
    onSuccess: async () => {
      toast.success("Status diperbarui.");
      await queryClient.invalidateQueries();
    },
    onError: () => toast.error("Gagal memperbarui status."),
  });

  const shown = filter === "all" ? bookings : bookings.filter((b) => b.status === filter);

  return (
    <div>
      <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink">Booking</h1>
      <p className="mt-1 text-[14px] text-ink-soft">
        Konfirmasi pengajuan, catat pembayaran, lalu terbitkan invoice.
      </p>

      <div className="mt-5 flex flex-wrap gap-1.5">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            aria-pressed={filter === item.value}
            onClick={() => setFilter(item.value)}
            className={`min-h-9 rounded-full border px-3.5 text-[12.5px] font-semibold transition-colors ${
              filter === item.value
                ? "border-primary bg-primary/12 text-primary"
                : "border-line bg-surface text-ink-soft hover:text-ink"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="mt-4 rounded-lg border border-dashed border-line bg-surface/60 p-6 text-[13.5px] text-ink-soft">
          Belum ada booking pada filter ini.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {shown.map((booking) => {
            const paid = stats.paidByBooking.get(booking.id) ?? 0;
            const remaining = Math.max(0, booking.total_price - paid);
            return (
              <li key={booking.id} className="rounded-lg border border-line bg-surface p-4">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[13px] font-bold text-ink">{booking.code}</span>
                      <Badge intent={STATUS_INTENT[booking.status]} size="sm">
                        {STATUS_LABEL[booking.status]}
                      </Badge>
                      <Badge intent={remaining === 0 ? "success" : paid > 0 ? "warning" : "danger"} size="sm">
                        {remaining === 0 ? "lunas" : paid > 0 ? "DP" : "belum bayar"}
                      </Badge>
                    </div>
                    <p className="mt-1 text-[13.5px] font-semibold text-ink">
                      {booking.customer_name} · {booking.customer_phone}
                    </p>
                    <p className="text-[12.5px] capitalize text-ink-soft">
                      {booking.service_slug} · {tanggalSingkat(booking.start_at)} {jam(booking.start_at)}–
                      {jam(booking.end_at)}
                    </p>
                    <p className="mt-1 text-[12.5px] text-ink-soft">
                      Total {rupiah(booking.total_price)} · dibayar {rupiah(paid)}
                      {remaining > 0 ? ` · sisa ${rupiah(remaining)}` : ""}
                    </p>
                    {booking.discount_amount > 0 && (
                      <p className="text-[12px] text-success">
                        Diskon {rupiah(booking.discount_amount)}
                        {booking.discount_kind === "percent" ? ` (${booking.discount_value}%)` : ""} dari{" "}
                        {rupiah(booking.subtotal)}
                        {booking.discount_note ? ` · ${booking.discount_note}` : ""}
                      </p>
                    )}
                    {booking.notes && (
                      <p className="mt-1 text-[12px] text-ink-soft">Catatan: {booking.notes}</p>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <DiscountDialog booking={booking} />
                    <PaymentDialog
                      bookingId={booking.id}
                      bookingCode={booking.code}
                      remaining={remaining}
                    />
                    <Link
                      to={`/admin/invoice/${booking.code}`}
                      className="inline-flex min-h-9 items-center rounded-full px-3 text-[12.5px] font-bold text-ink-soft hover:bg-surface-muted hover:text-ink"
                    >
                      Invoice
                    </Link>

                    {booking.status === "pending" && (
                      <Button
                        size="sm"
                        disabled={mutation.isPending}
                        onClick={() => mutation.mutate({ id: booking.id, status: "confirmed" })}
                      >
                        Konfirmasi
                      </Button>
                    )}
                    {booking.status === "confirmed" && (
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={mutation.isPending}
                        onClick={() => mutation.mutate({ id: booking.id, status: "completed" })}
                      >
                        Selesai
                      </Button>
                    )}
                    {booking.status !== "cancelled" && booking.status !== "completed" && (
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={mutation.isPending}
                        onClick={() => mutation.mutate({ id: booking.id, status: "cancelled" })}
                      >
                        Batalkan
                      </Button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
