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
import type { AdminPayment } from "@/lib/queries/admin";
import { rupiah } from "@/lib/types";

const METHOD_LABEL = {
  transfer: "Transfer",
  qris: "QRIS",
  tunai: "Tunai",
  edc: "EDC",
} as const;

const fmt = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" });

async function deletePayment(id: string) {
  const response = await fetch(`/api/admin/payments/${id}`, { method: "DELETE" });
  const data = (await response.json()) as { error?: string };
  if (!response.ok) throw new Error(data.error ?? "Gagal menghapus transaksi.");
}

export function AdminPaymentList({ payments }: { payments: AdminPayment[] }) {
  const router = useRouter();
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: deletePayment,
    onSuccess: () => {
      toast.success("Transaksi dihapus.");
      setConfirmId(null);
      router.refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  if (payments.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-line bg-surface/60 p-6 text-[13.5px] text-ink-soft">
        Belum ada transaksi tercatat.
      </p>
    );
  }

  return (
    <>
      <ul className="space-y-2">
        {payments.map((payment) => (
          <li
            key={payment.id}
            className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[14px] font-extrabold text-ink">{rupiah(payment.amount)}</span>
                <BadgeApp intent="soft" size="sm">
                  {METHOD_LABEL[payment.method]}
                </BadgeApp>
                <span className="text-[12px] text-ink-soft">{fmt.format(new Date(payment.paid_at))}</span>
              </div>
              <p className="mt-1 text-[12.5px] text-ink-soft">
                {payment.bookingCode ?? "—"} · {payment.studioName ?? "Studio"} ·{" "}
                {payment.customerName ?? "Customer"}
              </p>
              {payment.note && <p className="text-[12px] text-ink-soft">Catatan: {payment.note}</p>}
            </div>
            <ButtonApp
              size="sm"
              variant="ghost"
              onClick={() => setConfirmId(payment.id)}
              disabled={mutation.isPending}
            >
              Hapus
            </ButtonApp>
          </li>
        ))}
      </ul>

      <AlertDialog open={confirmId !== null} onOpenChange={(open) => !open && setConfirmId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus transaksi ini?</AlertDialogTitle>
            <AlertDialogDescription>
              Baris pembayaran dihapus dan status bayar booking dihitung ulang. Untuk koreksi salah
              input, hapus lalu catat ulang nominal yang benar.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (confirmId) mutation.mutate(confirmId);
              }}
            >
              Ya, hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
