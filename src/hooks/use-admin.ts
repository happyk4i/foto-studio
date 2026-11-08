import { useQuery } from "@tanstack/react-query";
import {
  adminBookings,
  adminPayments,
  getAddons,
  getGallery,
  getPackages,
  getServices,
  listBlackouts,
} from "@/lib/queries";

export const useBookings = () =>
  useQuery({ queryKey: ["admin", "bookings"], queryFn: adminBookings });

export const usePayments = () =>
  useQuery({ queryKey: ["admin", "payments"], queryFn: adminPayments });

export const usePackages = () =>
  useQuery({ queryKey: ["admin", "packages"], queryFn: getPackages });

export const useAddons = () => useQuery({ queryKey: ["admin", "addons"], queryFn: getAddons });

export const useGallery = () =>
  useQuery({ queryKey: ["admin", "gallery"], queryFn: getGallery });

export const useServices = () =>
  useQuery({ queryKey: ["services"], queryFn: getServices });

export const useBlackouts = () =>
  useQuery({ queryKey: ["admin", "blackouts"], queryFn: listBlackouts });

/** Ringkasan uang: total tagihan, diterima, sisa, per bulan, per metode. */
export function summarize(
  bookings: {
    total_price: number;
    subtotal?: number;
    discount_amount?: number;
    status: string;
    start_at: string;
    service_slug: string;
    id: string;
  }[],
  payments: { amount: number; paid_at: string; method: string; booking_id: string; status?: string }[],
) {
  const live = bookings.filter((b) => b.status !== "cancelled");
  // Transaksi yang ditandai gagal tidak dihitung sebagai pendapatan.
  const valid = payments.filter((p) => (p.status ?? "valid") === "valid");
  const billed = live.reduce((sum, b) => sum + b.total_price, 0);
  const gross = live.reduce((sum, b) => sum + (b.subtotal ?? b.total_price), 0);
  const discount = live.reduce((sum, b) => sum + (b.discount_amount ?? 0), 0);
  const received = valid.reduce((sum, p) => sum + p.amount, 0);
  const failed = payments.filter((p) => p.status === "failed").reduce((sum, p) => sum + p.amount, 0);
  const paidByBooking = new Map<string, number>();
  for (const payment of valid) {
    paidByBooking.set(payment.booking_id, (paidByBooking.get(payment.booking_id) ?? 0) + payment.amount);
  }

  const months: { key: string; label: string; amount: number }[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    months.push({
      key,
      label: new Intl.DateTimeFormat("id-ID", { month: "short", year: "2-digit" }).format(date),
      amount: valid
        .filter((p) => p.paid_at.slice(0, 7) === key)
        .reduce((sum, p) => sum + p.amount, 0),
    });
  }

  const methods = new Map<string, number>();
  for (const payment of valid) {
    methods.set(payment.method, (methods.get(payment.method) ?? 0) + payment.amount);
  }

  const services = new Map<string, number>();
  for (const booking of live) {
    services.set(booking.service_slug, (services.get(booking.service_slug) ?? 0) + booking.total_price);
  }

  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  return {
    billed,
    gross,
    discount,
    failed,
    received,
    outstanding: Math.max(0, billed - received),
    months,
    methods: [...methods.entries()].sort((a, b) => b[1] - a[1]),
    services: [...services.entries()].sort((a, b) => b[1] - a[1]),
    revenueThisMonth: months[months.length - 1].amount,
    bookingsThisMonth: bookings.filter((b) => b.start_at.slice(0, 7) === thisMonth && b.status !== "cancelled").length,
    pending: bookings.filter((b) => b.status === "pending").length,
    paidByBooking,
  };
}
