import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useBookings, usePayments } from "@/hooks/use-admin";
import { removePayment } from "@/lib/queries";
import { METHOD_LABEL } from "@/lib/types";
import { rupiah, tanggalSingkat } from "@/lib/utils";

export function AdminTransaksi() {
  const { data: payments = [] } = usePayments();
  const { data: bookings = [] } = useBookings();
  const queryClient = useQueryClient();
  const total = payments.reduce((sum, item) => sum + item.amount, 0);

  const mutation = useMutation({
    mutationFn: (id: string) => removePayment(id),
    onSuccess: async () => {
      toast.success("Transaksi dihapus.");
      await queryClient.invalidateQueries();
    },
    onError: () => toast.error("Gagal menghapus transaksi."),
  });

  return (
    <div className="max-w-[900px]">
      <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink">Transaksi</h1>
      <p className="mt-1 text-[14px] text-ink-soft">
        {payments.length} pembayaran tercatat · total {rupiah(total)}
      </p>

      {payments.length === 0 ? (
        <p className="mt-5 rounded-lg border border-dashed border-line bg-surface/60 p-6 text-[13.5px] text-ink-soft">
          Belum ada pembayaran. Catat lewat halaman Booking.
        </p>
      ) : (
        <ul className="mt-5 space-y-2">
          {payments.map((payment) => {
            const booking = bookings.find((b) => b.id === payment.booking_id);
            return (
              <li
                key={payment.id}
                className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[14px] font-extrabold text-ink">{rupiah(payment.amount)}</span>
                    <Badge intent="soft" size="sm">
                      {METHOD_LABEL[payment.method]}
                    </Badge>
                    <span className="text-[12px] text-ink-soft">{tanggalSingkat(payment.paid_at)}</span>
                  </div>
                  <p className="mt-1 text-[12.5px] text-ink-soft">
                    {booking?.code ?? "—"} · {booking?.customer_name ?? "—"}
                    {payment.note ? ` · ${payment.note}` : ""}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={mutation.isPending}
                  onClick={() => mutation.mutate(payment.id)}
                >
                  Hapus
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
