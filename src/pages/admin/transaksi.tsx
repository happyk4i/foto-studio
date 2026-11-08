import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useBookings, usePayments } from "@/hooks/use-admin";
import { markPaymentFailed } from "@/lib/queries";
import { METHOD_LABEL } from "@/lib/types";
import { rupiah, tanggalSingkat } from "@/lib/utils";

export function AdminTransaksi() {
  const { data: payments = [] } = usePayments();
  const { data: bookings = [] } = useBookings();
  const queryClient = useQueryClient();
  const [voiding, setVoiding] = useState<{ id: string; code: string } | null>(null);
  const [reason, setReason] = useState("");

  const valid = payments.filter((payment) => payment.status === "valid");
  const failed = payments.filter((payment) => payment.status === "failed");
  const totalValid = valid.reduce((sum, item) => sum + item.amount, 0);
  const totalFailed = failed.reduce((sum, item) => sum + item.amount, 0);

  const mutation = useMutation({
    mutationFn: () => markPaymentFailed(voiding!.id, reason || "Gagal"),
    onSuccess: async () => {
      toast.success("Transaksi ditandai gagal. Tidak dihitung sebagai pendapatan.");
      setVoiding(null);
      setReason("");
      await queryClient.invalidateQueries();
    },
    onError: () => toast.error("Gagal menandai transaksi."),
  });

  function downloadRecap() {
    const header = [
      "tanggal",
      "kode_booking",
      "pelanggan",
      "layanan",
      "metode",
      "nominal",
      "status_transaksi",
      "alasan_gagal",
      "catatan",
      "total_booking",
    ];
    const rows = payments.map((payment) => {
      const booking = bookings.find((item) => item.id === payment.booking_id);
      return [
        payment.paid_at.slice(0, 10),
        booking?.code ?? "",
        booking?.customer_name ?? "",
        booking?.service_slug ?? "",
        payment.method,
        String(payment.amount),
        payment.status,
        payment.failed_reason ?? "",
        payment.note ?? "",
        String(booking?.total_price ?? ""),
      ];
    });

    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `rekap-transaksi-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="max-w-[900px]">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink">Transaksi</h1>
          <p className="mt-1 text-[14px] text-ink-soft">
            {valid.length} transaksi sah · {rupiah(totalValid)}
            {failed.length > 0 ? ` · ${failed.length} gagal (${rupiah(totalFailed)}) tidak dihitung` : ""}
          </p>
        </div>
        <Button size="sm" variant="secondary" onClick={downloadRecap} disabled={payments.length === 0}>
          Unduh rekap (CSV)
        </Button>
      </div>

      <p className="mt-3 rounded-lg border border-line bg-surface-muted/50 p-3 text-[12.5px] text-ink-soft">
        Transaksi tidak bisa dihapus. Kalau transfer gagal atau salah input, tandai <strong>gagal</strong> —
        catatannya tetap tersimpan untuk audit, tetapi tidak dihitung sebagai pendapatan.
      </p>

      {payments.length === 0 ? (
        <p className="mt-4 rounded-lg border border-dashed border-line bg-surface/60 p-6 text-[13.5px] text-ink-soft">
          Belum ada pembayaran. Catat lewat halaman Booking.
        </p>
      ) : (
        <ul className="mt-4 space-y-2">
          {payments.map((payment) => {
            const booking = bookings.find((item) => item.id === payment.booking_id);
            const isFailed = payment.status === "failed";
            return (
              <li
                key={payment.id}
                className={`flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between ${
                  isFailed ? "border-line bg-surface-muted/40" : "border-line bg-surface"
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[14px] font-extrabold ${
                        isFailed ? "text-ink-soft line-through" : "text-ink"
                      }`}
                    >
                      {rupiah(payment.amount)}
                    </span>
                    <Badge intent={isFailed ? "danger" : "soft"} size="sm">
                      {isFailed ? "gagal" : METHOD_LABEL[payment.method]}
                    </Badge>
                    <span className="text-[12px] text-ink-soft">{tanggalSingkat(payment.paid_at)}</span>
                  </div>
                  <p className="mt-1 text-[12.5px] text-ink-soft">
                    {booking?.code ?? "—"} · {booking?.customer_name ?? "—"}
                    {payment.note ? ` · ${payment.note}` : ""}
                  </p>
                  {isFailed && payment.failed_reason && (
                    <p className="text-[12px] text-error">Gagal: {payment.failed_reason}</p>
                  )}
                </div>

                {!isFailed && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setVoiding({ id: payment.id, code: booking?.code ?? "-" });
                      setReason("");
                    }}
                  >
                    Tandai gagal
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {voiding && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4">
          <div className="w-full max-w-[400px] rounded-[var(--radius-lg)] border border-line bg-surface p-5">
            <h2 className="text-[16px] font-bold text-ink">Tandai transaksi gagal</h2>
            <p className="mt-1 text-[12.5px] text-ink-soft">
              {voiding.code} · data tidak dihapus, hanya tidak dihitung sebagai pendapatan.
            </p>
            <label className="mt-4 block">
              <span className="text-[12px] text-ink-soft">Alasan</span>
              <input
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Transfer dibatalkan bank, salah input…"
                className="mt-1 min-h-11 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[14px] text-ink"
              />
            </label>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setVoiding(null)}>
                Batal
              </Button>
              <Button size="sm" disabled={mutation.isPending} onClick={() => mutation.mutate()}>
                {mutation.isPending ? "Menyimpan…" : "Tandai gagal"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
