import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { addPayment } from "@/lib/queries";
import type { Payment } from "@/lib/types";
import { rupiah } from "@/lib/utils";

const METHODS: { value: Payment["method"]; label: string }[] = [
  { value: "transfer", label: "Transfer bank" },
  { value: "qris", label: "QRIS" },
  { value: "tunai", label: "Tunai" },
  { value: "edc", label: "Kartu / EDC" },
];

export function PaymentDialog({
  bookingId,
  bookingCode,
  remaining,
  onDone,
}: {
  bookingId: string;
  bookingCode: string;
  remaining: number;
  onDone?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(String(remaining));
  const [method, setMethod] = useState<Payment["method"]>("transfer");
  const [paidAt, setPaidAt] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: addPayment,
    onSuccess: async () => {
      toast.success("Pembayaran tercatat.");
      setOpen(false);
      setNote("");
      await queryClient.invalidateQueries();
      onDone?.();
    },
    onError: (error: Error) =>
      toast.error(
        error.message.includes("23514") || error.message.includes("melebihi")
          ? "Nominal melebihi sisa tagihan."
          : "Gagal mencatat pembayaran.",
      ),
  });

  if (remaining <= 0) return <span className="text-[12px] font-semibold text-success">Lunas</span>;

  return (
    <>
      <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>
        Catat bayar
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4">
          <div className="w-full max-w-[420px] rounded-[var(--radius-lg)] border border-line bg-surface p-5">
            <h2 className="text-[16px] font-bold text-ink">Catat pembayaran</h2>
            <p className="mt-1 text-[12.5px] text-ink-soft">
              {bookingCode} · sisa <strong>{rupiah(remaining)}</strong>
            </p>

            <div className="mt-4 space-y-3">
              <label className="block">
                <span className="text-[12px] text-ink-soft">Nominal (Rp)</span>
                <input
                  type="number"
                  min={1}
                  max={remaining}
                  step={1000}
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  className="mt-1 min-h-11 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[14px] text-ink"
                />
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="text-[12px] text-ink-soft">Metode</span>
                  <select
                    value={method}
                    onChange={(event) => setMethod(event.target.value as Payment["method"])}
                    className="mt-1 min-h-11 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[14px] text-ink"
                  >
                    {METHODS.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-[12px] text-ink-soft">Tanggal</span>
                  <input
                    type="date"
                    value={paidAt}
                    onChange={(event) => setPaidAt(event.target.value)}
                    className="mt-1 min-h-11 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[14px] text-ink"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-[12px] text-ink-soft">Catatan (opsional)</span>
                <input
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="DP 50%, transfer BCA…"
                  className="mt-1 min-h-11 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[14px] text-ink"
                />
              </label>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
                Batal
              </Button>
              <Button
                size="sm"
                disabled={mutation.isPending}
                onClick={() =>
                  mutation.mutate({
                    bookingId,
                    amount: Number(amount),
                    method,
                    paidAt: new Date(`${paidAt}T09:00:00+07:00`).toISOString(),
                    note,
                  })
                }
              >
                {mutation.isPending ? "Menyimpan…" : "Simpan"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
