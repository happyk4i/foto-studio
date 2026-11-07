"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { BadgeApp } from "@/components/atoms/badge-app";
import { ButtonApp } from "@/components/atoms/button-app";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { rupiah } from "@/lib/types";

export type PartnerBooking = {
  id: string;
  code: string;
  start_at: string;
  end_at: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  total_price: number;
  notes: string | null;
  packages: { name: string; duration_minutes: number } | { name: string; duration_minutes: number }[] | null;
};

async function patchStatus({ id, status }: { id: string; status: string }) {
  const response = await fetch(`/api/partner/bookings/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  const data = (await response.json()) as { error?: string };
  if (!response.ok) throw new Error(data.error ?? "Gagal mengubah status.");
  return data;
}

const INTENT = {
  pending: "warning",
  confirmed: "success",
  completed: "soft",
  cancelled: "danger",
} as const;

const LABEL = {
  pending: "Menunggu",
  confirmed: "Terkonfirmasi",
  completed: "Selesai",
  cancelled: "Dibatalkan",
} as const;

const fmt = new Intl.DateTimeFormat("id-ID", {
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

export function PartnerBookingList({ bookings }: { bookings: PartnerBooking[] }) {
  const router = useRouter();
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const mutation = useMutation({
    mutationFn: patchStatus,
    onSuccess: () => {
      toast.success("Status booking diperbarui.");
      router.refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (bookings.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-line bg-surface/60 p-6 text-[13.5px] text-ink-soft">
        Belum ada booking masuk.
      </p>
    );
  }

  return (
    <>
      <ul className="space-y-3">
      {bookings.map((b) => {
        const pkg = Array.isArray(b.packages) ? b.packages[0] : b.packages;
        return (
          <li key={b.id} className="rounded-lg border border-line bg-surface p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[14.5px] font-bold text-ink">
                    {fmt.format(new Date(b.start_at))} WIB
                  </p>
                  <BadgeApp intent={INTENT[b.status]} size="sm">
                    {LABEL[b.status]}
                  </BadgeApp>
                </div>
                <p className="mt-1 text-[12.5px] text-ink-soft">
                  {b.code} · {pkg?.name ?? "Paket"} · {rupiah(b.total_price)}
                </p>
                {b.notes && <p className="mt-1 text-[12.5px] text-ink-soft">Catatan: {b.notes}</p>}
              </div>

              <div className="flex shrink-0 flex-wrap gap-2">
                {b.status === "pending" && (
                  <ButtonApp
                    size="sm"
                    onClick={() => mutation.mutate({ id: b.id, status: "confirmed" })}
                    disabled={mutation.isPending}
                  >
                    Konfirmasi
                  </ButtonApp>
                )}
                {b.status === "confirmed" && (
                  <ButtonApp
                    size="sm"
                    variant="secondary"
                    onClick={() => mutation.mutate({ id: b.id, status: "completed" })}
                    disabled={mutation.isPending}
                  >
                    Tandai selesai
                  </ButtonApp>
                )}
                {b.status !== "cancelled" && b.status !== "completed" && (
                  <ButtonApp
                    size="sm"
                    variant="ghost"
                    onClick={() => setConfirmId(b.id)}
                    disabled={mutation.isPending}
                  >
                    Batalkan
                  </ButtonApp>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ul>

      <AlertDialog open={confirmId !== null} onOpenChange={(open) => !open && setConfirmId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Batalkan booking ini?</AlertDialogTitle>
            <AlertDialogDescription>
              Slot akan dilepas dan customer perlu memesan ulang. Tindakan ini tidak bisa
              dibatalkan dari dashboard.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Simpan dulu</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (confirmId) mutation.mutate({ id: confirmId, status: "cancelled" });
                setConfirmId(null);
              }}
            >
              Ya, batalkan
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
