import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { setBookingDiscount } from "@/lib/queries";
import type { Booking } from "@/lib/types";
import { rupiah } from "@/lib/utils";

export function DiscountDialog({ booking }: { booking: Booking }) {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<"percent" | "amount">(booking.discount_kind ?? "percent");
  const [value, setValue] = useState(String(booking.discount_value || ""));
  const [note, setNote] = useState(booking.discount_note ?? "");
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (discount: { kind: "percent" | "amount" | null; value: number; note?: string }) =>
      setBookingDiscount(booking.id, discount),
    onSuccess: async () => {
      toast.success("Diskon diperbarui.");
      setOpen(false);
      await queryClient.invalidateQueries();
    },
    onError: () => toast.error("Gagal menyimpan diskon."),
  });

  const numeric = Math.max(0, Number(value) || 0);
  const preview =
    kind === "percent"
      ? Math.min(booking.subtotal, Math.round((booking.subtotal * Math.min(numeric, 100)) / 100))
      : Math.min(booking.subtotal, numeric);

  return (
    <>
      <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>
        {booking.discount_amount > 0 ? `Diskon ${rupiah(booking.discount_amount)}` : "Diskon"}
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4">
          <div className="w-full max-w-[420px] rounded-[var(--radius-lg)] border border-line bg-surface p-5">
            <h2 className="text-[16px] font-bold text-ink">Diskon booking</h2>
            <p className="mt-1 text-[12.5px] text-ink-soft">
              {booking.code} · subtotal <strong>{rupiah(booking.subtotal)}</strong>
            </p>

            <div className="mt-4 flex gap-1.5">
              {(
                [
                  { value: "percent", label: "Persen (%)" },
                  { value: "amount", label: "Nominal (Rp)" },
                ] as const
              ).map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={kind === option.value}
                  onClick={() => setKind(option.value)}
                  className={`min-h-9 rounded-full border px-3.5 text-[12.5px] font-semibold ${
                    kind === option.value
                      ? "border-primary bg-primary/12 text-primary"
                      : "border-line bg-surface text-ink-soft"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <div className="mt-3 space-y-3">
              <label className="block">
                <span className="text-[12px] text-ink-soft">
                  {kind === "percent" ? "Besar diskon (0–100)" : "Potongan (Rp)"}
                </span>
                <input
                  type="number"
                  min={0}
                  max={kind === "percent" ? 100 : booking.subtotal}
                  step={kind === "percent" ? 1 : 1000}
                  value={value}
                  onChange={(event) => setValue(event.target.value)}
                  className="mt-1 min-h-11 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[14px] text-ink"
                />
              </label>

              <label className="block">
                <span className="text-[12px] text-ink-soft">Catatan (opsional)</span>
                <input
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Promo ramadhan, repeat customer…"
                  className="mt-1 min-h-11 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[14px] text-ink"
                />
              </label>

              <p className="rounded-[var(--radius-md)] bg-surface-muted/60 p-3 text-[12.5px] text-ink-soft">
                Potongan {rupiah(preview)} · total menjadi{" "}
                <strong className="text-ink">{rupiah(booking.subtotal - preview)}</strong>
              </p>
            </div>

            <div className="mt-5 flex flex-wrap justify-end gap-2">
              {booking.discount_amount > 0 && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => mutation.mutate({ kind: null, value: 0 })}
                >
                  Hapus diskon
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
                Batal
              </Button>
              <Button
                size="sm"
                disabled={mutation.isPending || numeric <= 0}
                onClick={() => mutation.mutate({ kind, value: numeric, note })}
              >
                {mutation.isPending ? "Menyimpan…" : "Simpan diskon"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
