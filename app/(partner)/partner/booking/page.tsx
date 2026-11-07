import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PartnerBookingList } from "@/components/molecules/partner-booking-list";
import { getPartnerBookings, getPartnerContext } from "@/lib/queries/partner";

export const metadata: Metadata = { title: "Booking masuk — Studioin" };
export const dynamic = "force-dynamic";

export default async function PartnerBookingsPage() {
  const ctx = await getPartnerContext();
  if (!ctx?.studio) notFound();

  const bookings = await getPartnerBookings(ctx.studio.id);

  return (
    <div className="max-w-[820px]">
      <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink">Booking masuk</h1>
      <p className="mt-1 text-[14px] text-ink-soft">
        Konfirmasi permintaan customer. Status hanya bisa diubah lewat alur ini — harga dan jadwal
        terkunci setelah booking dibuat.
      </p>

      <div className="mt-6">
        <PartnerBookingList bookings={bookings} />
      </div>
    </div>
  );
}
