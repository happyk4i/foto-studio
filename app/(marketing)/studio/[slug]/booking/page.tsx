import { notFound } from "next/navigation";
import { BookingForm } from "@/components/molecules/booking-form";
import { getStudioBySlug } from "@/lib/queries/studios";

export default async function BookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ paket?: string }>;
}) {
  const [{ slug }, { paket }] = await Promise.all([params, searchParams]);
  const studio = await getStudioBySlug(slug);
  if (!studio) notFound();

  if (studio.packages.length === 0) {
    return (
      <div className="section">
        <div className="wrap max-w-[52ch]">
          <h1 className="font-serif text-[clamp(1.8rem,3vw,2.4rem)] text-ink">
            Paket belum tersedia
          </h1>
          <p className="mt-3 text-[15px] text-ink-soft">
            {studio.name} belum mempublikasikan paket. Coba studio lain atau hubungi tim Studioin.
          </p>
          <a
            href="/studio"
            className="mt-6 inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-[14px] font-bold text-on-primary"
          >
            Lihat studio lain
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="section">
      <div className="wrap grid gap-8 lg:grid-cols-[1fr_0.85fr] lg:gap-14">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-[0.06em] text-primary">
            Booking sesi
          </p>
          <h1 className="mt-2 font-serif text-[clamp(1.9rem,3.4vw,2.8rem)] font-normal leading-[1.1] text-ink">
            {studio.name}
          </h1>
          <p className="mt-2 text-[14px] text-ink-soft">
            {studio.city} · Pilih paket, tanggal, dan jam sesi. Konfirmasi dikirim lewat email.
          </p>

          <div className="mt-7">
            <BookingForm
              studioId={studio.id}
              studioName={studio.name}
              packages={studio.packages.map((p) => ({
                id: p.id,
                name: p.name,
                durationMinutes: p.durationMinutes,
                price: p.price,
              }))}
              initialPackageId={paket}
            />
          </div>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="overflow-hidden rounded-xl border border-line bg-surface">
            {studio.image && (
              <img
                src={studio.image}
                alt={studio.alt}
                width={800}
                height={600}
                className="aspect-[4/3] w-full object-cover"
              />
            )}
            <div className="p-5">
              <p className="text-[13px] text-ink-soft">Yang kamu dapat</p>
              <ul className="mt-2 space-y-2 text-[13.5px] text-ink">
                {["Studio sesuai jadwal", "Konfirmasi via email", "Pembatalan gratis 48 jam"].map(
                  (t) => (
                    <li key={t} className="flex gap-2">
                      <span className="text-success" aria-hidden="true">
                        ✓
                      </span>
                      {t}
                    </li>
                  ),
                )}
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
