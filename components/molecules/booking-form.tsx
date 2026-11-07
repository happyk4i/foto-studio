"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ButtonApp } from "@/components/atoms/button-app";
import { InputApp } from "@/components/atoms/input-app";
import { Label } from "@/components/ui/label";
import { rupiah } from "@/lib/types";

type PackageOption = {
  id: string;
  name: string;
  durationMinutes: number;
  price: number;
};

type BookingFormProps = {
  studioId: string;
  studioName: string;
  packages: PackageOption[];
  initialPackageId?: string;
};

async function postBooking(payload: {
  studioId: string;
  packageId: string;
  startAt: string;
  endAt: string;
  totalPrice: number;
  notes?: string;
}) {
  const response = await fetch("/api/bookings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = (await response.json()) as { booking?: { code: string }; error?: string };
  if (!response.ok || !data.booking) throw new Error(data.error ?? "Gagal membuat booking.");
  return data.booking;
}

export function BookingForm({
  studioId,
  studioName,
  packages,
  initialPackageId,
}: BookingFormProps) {
  const router = useRouter();
  const [packageId, setPackageId] = useState(initialPackageId ?? packages[0]?.id ?? "");
  const selected = packages.find((p) => p.id === packageId) ?? packages[0];

  const mutation = useMutation({
    mutationFn: postBooking,
    onSuccess: (booking) => {
      toast.success(`Booking ${booking.code} dibuat. Cek email untuk konfirmasi.`);
      router.push("/akun");
      router.refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) {
      toast.error("Pilih paket terlebih dahulu.");
      return;
    }

    const form = new FormData(event.currentTarget);
    const date = String(form.get("date"));
    const time = String(form.get("time"));
    if (!date || !time) {
      toast.error("Lengkapi tanggal dan jam sesi.");
      return;
    }

    const startAt = new Date(`${date}T${time}:00`);
    const endAt = new Date(startAt.getTime() + selected.durationMinutes * 60_000);

    mutation.mutate({
      studioId,
      packageId: selected.id,
      startAt: startAt.toISOString(),
      endAt: endAt.toISOString(),
      totalPrice: selected.price,
      notes: String(form.get("notes") || "") || undefined,
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <fieldset>
        <legend className="text-[13px] font-bold text-ink">Paket</legend>
        <div className="mt-2 space-y-2">
          {packages.map((p) => (
            <label
              key={p.id}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg border p-4 transition-colors ${
                p.id === packageId
                  ? "border-primary bg-primary/5"
                  : "border-line bg-surface hover:border-ink/20"
              }`}
            >
              <span>
                <span className="block text-[14px] font-bold text-ink">{p.name}</span>
                <span className="block text-[12.5px] text-ink-soft">{p.durationMinutes} menit</span>
              </span>
              <span className="flex items-center gap-3">
                <span className="text-[14px] font-extrabold text-ink">{rupiah(p.price)}</span>
                <input
                  type="radio"
                  name="packageId"
                  value={p.id}
                  checked={p.id === packageId}
                  onChange={() => setPackageId(p.id)}
                  className="size-4 accent-[var(--color-primary)]"
                />
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="date">Tanggal</Label>
          <InputApp id="date" name="date" type="date" required min={new Date().toISOString().slice(0, 10)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="time">Jam mulai</Label>
          <InputApp id="time" name="time" type="time" required min="09:00" max="17:00" step={1800} />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notes">Catatan (opsional)</Label>
        <InputApp id="notes" name="notes" placeholder="Konsep, jumlah orang, properti tambahan…" />
      </div>

      <div className="rounded-lg border border-line bg-surface-muted/40 p-4">
        <p className="flex items-center justify-between text-[14px]">
          <span className="text-ink-soft">Total</span>
          <span className="text-[18px] font-extrabold text-ink">
            {selected ? rupiah(selected.price) : "—"}
          </span>
        </p>
        <p className="mt-1 text-[12px] text-ink-soft">
          Pembayaran dilakukan setelah studio mengonfirmasi slot {studioName}.
        </p>
      </div>

      <ButtonApp type="submit" block size="lg" disabled={mutation.isPending || !selected}>
        {mutation.isPending ? "Memproses…" : "Konfirmasi booking"}
      </ButtonApp>
    </form>
  );
}
