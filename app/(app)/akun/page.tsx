import type { Metadata } from "next";
import { BadgeApp } from "@/components/atoms/badge-app";
import { ButtonApp } from "@/components/atoms/button-app";
import { ReviewForm } from "@/components/molecules/review-form";
import { getMyRole } from "@/lib/queries/admin";
import { listMyBookings, type BookingRow } from "@/lib/queries/bookings";
import { rupiah, type BookingStatus } from "@/lib/types";

export const metadata: Metadata = { title: "Booking saya — Studioin" };
export const dynamic = "force-dynamic";

const STATUS_INTENT: Record<BookingStatus, "success" | "warning" | "soft" | "danger"> = {
  pending: "warning",
  confirmed: "success",
  completed: "soft",
  cancelled: "danger",
};

const STATUS_LABEL: Record<BookingStatus, string> = {
  pending: "Menunggu konfirmasi",
  confirmed: "Terkonfirmasi",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};

function formatRange(start: string, end: string) {
  const formatter = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  const time = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" });
  return `${formatter.format(new Date(start))} – ${time.format(new Date(end))} WIB`;
}

export default async function AccountPage() {
  let bookings: BookingRow[] = [];
  let failed = false;
  const role = await getMyRole();

  try {
    bookings = await listMyBookings();
  } catch {
    failed = true;
  }

  return (
    <div className="section">
      <div className="wrap max-w-[900px]">
        <h1 className="font-serif text-[clamp(1.8rem,3.2vw,2.6rem)] font-normal leading-[1.1] text-ink">
          Booking saya
        </h1>
        <p className="mt-2 text-[14.5px] text-ink-soft">
          Semua sesi foto yang kamu jadwalkan lewat Studioin.
        </p>

        {(role === "admin" || role === "partner") && (
          <div className="mt-4 flex flex-wrap gap-2">
            {role === "admin" && (
              <ButtonApp href="/admin" variant="secondary" size="sm">
                Panel admin
              </ButtonApp>
            )}
            {role === "partner" && (
              <ButtonApp href="/partner" variant="secondary" size="sm">
                Dashboard partner
              </ButtonApp>
            )}
          </div>
        )}

        {failed && (
          <p className="mt-6 rounded-lg border border-warning/40 bg-warning/10 p-4 text-[13.5px] text-ink">
            Data booking belum bisa dimuat. Pastikan koneksi database aktif, lalu muat ulang halaman.
          </p>
        )}

        {!failed && bookings.length === 0 && (
          <div className="mt-8 rounded-xl border border-dashed border-line bg-surface/60 p-10 text-center">
            <h2 className="text-[17px] font-bold text-ink">Belum ada booking</h2>
            <p className="mx-auto mt-1 max-w-[40ch] text-[14px] text-ink-soft">
              Cari studio yang cocok, pilih paket, lalu tentukan jadwal sesimu.
            </p>
            <ButtonApp href="/studio" className="mt-5">
              Cari studio
            </ButtonApp>
          </div>
        )}

        <ul className="mt-8 space-y-4">
          {bookings.map((b) => (
            <li
              key={b.id}
              className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-[16px] font-bold text-ink">{b.studio?.name ?? "Studio"}</h2>
                  <BadgeApp intent={STATUS_INTENT[b.status]} size="sm">
                    {STATUS_LABEL[b.status]}
                  </BadgeApp>
                </div>
                <p className="mt-1 text-[13px] text-ink-soft">{formatRange(b.start_at, b.end_at)}</p>
                <p className="mt-1 text-[12.5px] text-ink-soft">
                  {b.package?.name ?? "Paket"} · Kode {b.code}
                </p>
              </div>
              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                <p className="text-[16px] font-extrabold text-ink">{rupiah(b.total_price)}</p>
                {b.studio?.slug && (
                  <ButtonApp href={`/studio/${b.studio.slug}`} variant="secondary" size="sm">
                    Lihat studio
                  </ButtonApp>
                )}
                {b.status === "completed" && b.studio && !b.review && (
                  <ReviewForm bookingId={b.id} studioName={b.studio.name} />
                )}
                {b.review && (
                  <p className="text-[12.5px] text-ink-soft" aria-label={`Ulasan ${b.review.rating} dari 5`}>
                    <span className="text-warning">{"★".repeat(b.review.rating)}</span> sudah diulas
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
