import type { Metadata } from "next";
import { AdminBookingTable } from "@/components/molecules/admin-booking-table";
import { listAdminBookings } from "@/lib/queries/admin";

export const metadata: Metadata = { title: "Booking — Studioin Admin" };
export const dynamic = "force-dynamic";

export default async function AdminBookingPage() {
  const bookings = await listAdminBookings();

  return (
    <div>
      <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink">Booking</h1>
      <p className="mt-1 text-[14px] text-ink-soft">
        Semua booking lintas studio. Pembayaran dicatat di sini, invoice dibuat per kode booking.
      </p>

      <div className="mt-6">
        <AdminBookingTable bookings={bookings} />
      </div>
    </div>
  );
}
