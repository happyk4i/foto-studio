"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { BadgeApp } from "@/components/atoms/badge-app";
import { ButtonApp } from "@/components/atoms/button-app";
import { AdminPaymentForm } from "@/components/molecules/admin-payment-form";
import type { AdminBooking } from "@/lib/queries/admin";
import { rupiah } from "@/lib/types";

const STATUS_INTENT = {
  pending: "warning",
  confirmed: "success",
  completed: "soft",
  cancelled: "danger",
} as const;

const STATUS_LABEL = {
  pending: "Menunggu",
  confirmed: "Terkonfirmasi",
  completed: "Selesai",
  cancelled: "Dibatalkan",
} as const;

const PAY_LABEL = {
  unpaid: "Belum bayar",
  partial: "DP",
  paid: "Lunas",
} as const;

const PAY_INTENT = {
  unpaid: "danger",
  partial: "warning",
  paid: "success",
} as const;

const fmt = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

async function patchStatus({ id, status }: { id: string; status: AdminBooking["status"] }) {
  const response = await fetch(`/api/admin/bookings/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  const data = (await response.json()) as { error?: string };
  if (!response.ok) throw new Error(data.error ?? "Gagal mengubah status booking.");
}

export function AdminBookingTable({ bookings }: { bookings: AdminBooking[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<"all" | AdminBooking["status"]>("all");

  const mutation = useMutation({
    mutationFn: patchStatus,
    onSuccess: () => {
      toast.success("Status booking diperbarui.");
      router.refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const shown = filter === "all" ? bookings : bookings.filter((b) => b.status === filter);

  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        {(["all", "pending", "confirmed", "completed", "cancelled"] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
            className={`min-h-9 rounded-full border px-3 text-[12.5px] font-semibold transition-colors ${
              filter === value
                ? "border-primary bg-primary/12 text-primary"
                : "border-line bg-surface text-ink-soft hover:text-ink"
            }`}
          >
            {value === "all" ? `Semua (${bookings.length})` : STATUS_LABEL[value]}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="mt-4 rounded-lg border border-dashed border-line bg-surface/60 p-6 text-[13.5px] text-ink-soft">
          Tidak ada booking pada filter ini.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {shown.map((booking) => {
            const remaining = Math.max(0, booking.total_price - booking.paid);
            return (
              <li key={booking.id} className="rounded-lg border border-line bg-surface p-4">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[13px] font-bold text-ink">{booking.code}</span>
                      <BadgeApp intent={STATUS_INTENT[booking.status]} size="sm">
                        {STATUS_LABEL[booking.status]}
                      </BadgeApp>
                      <BadgeApp intent={PAY_INTENT[booking.payment_status]} size="sm">
                        {PAY_LABEL[booking.payment_status]}
                      </BadgeApp>
                    </div>
                    <p className="mt-1 text-[13.5px] font-semibold text-ink">
                      {booking.studio?.name ?? "Studio"} · {booking.package?.name ?? "Paket"}
                    </p>
                    <p className="text-[12.5px] text-ink-soft">
                      {fmt.format(new Date(booking.start_at))} WIB ·{" "}
                      {booking.customer?.name ?? "Customer"}
                      {booking.customer?.phone ? ` · ${booking.customer.phone}` : ""}
                    </p>
                    <p className="mt-1 text-[12.5px] text-ink-soft">
                      Tagihan {rupiah(booking.total_price)} · dibayar {rupiah(booking.paid)}
                      {remaining > 0 ? ` · sisa ${rupiah(remaining)}` : ""}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <AdminPaymentForm
                      bookingId={booking.id}
                      bookingCode={booking.code}
                      remaining={remaining}
                    />
                    <ButtonApp href={`/admin/invoice/${booking.code}`} variant="ghost" size="sm">
                      Invoice
                    </ButtonApp>
                    {booking.status === "pending" && (
                      <ButtonApp
                        size="sm"
                        disabled={mutation.isPending}
                        onClick={() => mutation.mutate({ id: booking.id, status: "confirmed" })}
                      >
                        Konfirmasi
                      </ButtonApp>
                    )}
                    {booking.status === "confirmed" && (
                      <ButtonApp
                        size="sm"
                        variant="secondary"
                        disabled={mutation.isPending}
                        onClick={() => mutation.mutate({ id: booking.id, status: "completed" })}
                      >
                        Selesai
                      </ButtonApp>
                    )}
                    {booking.status !== "cancelled" && booking.status !== "completed" && (
                      <ButtonApp
                        size="sm"
                        variant="ghost"
                        disabled={mutation.isPending}
                        onClick={() => mutation.mutate({ id: booking.id, status: "cancelled" })}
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
      )}
    </div>
  );
}
