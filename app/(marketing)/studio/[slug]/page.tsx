import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BadgeApp } from "@/components/atoms/badge-app";
import { ButtonApp } from "@/components/atoms/button-app";
import { PriceTag } from "@/components/atoms/price-tag";
import { RatingStars } from "@/components/atoms/rating-stars";
import { getStudioBySlug, getStudioReviews } from "@/lib/queries/studios";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const studio = await getStudioBySlug(slug);
  if (!studio) return { title: "Studio tidak ditemukan — Studioin" };
  return {
    title: `${studio.name} — Studioin`,
    description: `Booking ${studio.name} di ${studio.city}. Mulai Rp${studio.priceFrom.toLocaleString("id-ID")} per sesi.`,
  };
}

export default async function StudioDetailPage({ params }: Params) {
  const { slug } = await params;
  const studio = await getStudioBySlug(slug);
  if (!studio) notFound();

  const reviews = await getStudioReviews(studio.id);
  const dateFmt = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="section">
      <div className="wrap">
        <nav aria-label="Breadcrumb" className="mb-5 flex gap-2 text-[13px] text-ink-soft">
          <a href="/studio" className="hover:text-ink">
            Cari studio
          </a>
          <span aria-hidden="true">/</span>
          <span className="text-ink">{studio.name}</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:gap-12">
          <div>
            <div className="overflow-hidden rounded-xl border border-line bg-surface">
              {studio.image ? (
                <img
                  src={studio.image}
                  alt={studio.alt}
                  width={1200}
                  height={800}
                  className="aspect-[3/2] w-full object-cover"
                />
              ) : (
                <div className="grid aspect-[3/2] place-items-center text-[13px] text-ink-soft">
                  Foto studio belum tersedia
                </div>
              )}
            </div>

            {studio.photos.length > 0 && (
              <ul className="mt-4 grid grid-cols-4 gap-2">
                {studio.photos.slice(0, 4).map((photo) => (
                  <li key={photo.id} className="overflow-hidden rounded-lg border border-line bg-surface">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      width={400}
                      height={300}
                      loading="lazy"
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <BadgeApp size="sm">{studio.type}</BadgeApp>
              <RatingStars value={studio.rating} count={studio.reviewCount} />
              <span className="text-[13px] text-ink-soft">{studio.city}</span>
            </div>

            <h1 className="mt-3 font-serif text-[clamp(1.9rem,3.4vw,2.8rem)] font-normal leading-[1.1] text-ink">
              {studio.name}
            </h1>

            {studio.description && (
              <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-ink-soft">
                {studio.description}
              </p>
            )}

            {studio.facilities.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-2">
                {studio.facilities.map((f) => (
                  <li key={f}>
                    <BadgeApp>{f}</BadgeApp>
                  </li>
                ))}
              </ul>
            )}

            <section id="paket" className="mt-10" aria-labelledby="paket-title">
              <h2 id="paket-title" className="text-[18px] font-bold tracking-[-0.01em]">
                Paket yang tersedia
              </h2>

              {studio.packages.length === 0 ? (
                <p className="mt-3 rounded-lg border border-dashed border-line bg-surface/60 p-5 text-[14px] text-ink-soft">
                  Paket untuk studio ini belum dipublikasikan. Hubungi tim Studioin untuk
                  ketersediaan terbaru.
                </p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {studio.packages.map((p) => (
                    <li
                      key={p.id}
                      className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="text-[15px] font-bold text-ink">{p.name}</p>
                        <p className="mt-1 text-[13px] text-ink-soft">
                          {p.durationMinutes} menit
                          {p.isSelfService ? " · tanpa fotografer" : " · dengan fotografer"}
                        </p>
                        {p.includes.length > 0 && (
                          <p className="mt-1.5 text-[12.5px] text-ink-soft">
                            Termasuk: {p.includes.join(", ")}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                        <PriceTag amount={p.price} label="" suffix="" size="sm" />
                        <ButtonApp
                          href={`/studio/${studio.slug}/booking?paket=${p.id}`}
                          size="sm"
                        >
                          Pilih paket
                        </ButtonApp>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="mt-10" aria-labelledby="ulasan-title">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id="ulasan-title" className="text-[18px] font-bold tracking-[-0.01em]">
                  Ulasan
                </h2>
                {studio.reviewCount > 0 && (
                  <RatingStars value={studio.rating} count={studio.reviewCount} />
                )}
              </div>

              {reviews.length === 0 ? (
                <p className="mt-3 rounded-lg border border-dashed border-line bg-surface/60 p-5 text-[14px] text-ink-soft">
                  Belum ada ulasan. Ulasan hanya bisa ditulis customer setelah sesi selesai.
                </p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {reviews.map((review) => (
                    <li key={review.id} className="rounded-lg border border-line bg-surface p-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[14px] font-bold text-ink">{review.author}</span>
                        <span className="text-[13px] tracking-[0.08em] text-warning" aria-hidden="true">
                          {"★".repeat(review.rating)}
                          <span className="text-line">{"★".repeat(5 - review.rating)}</span>
                        </span>
                        <span className="sr-only">{review.rating} dari 5 bintang</span>
                        <span className="text-[12px] text-ink-soft">
                          {dateFmt.format(new Date(review.createdAt))}
                        </span>
                      </div>
                      {review.body && (
                        <p className="mt-2 text-[14px] leading-relaxed text-ink-soft">{review.body}</p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-xl border border-line bg-surface p-6 shadow-[var(--shadow-float)]">
              <PriceTag amount={studio.priceFrom} />
              <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">
                Harga mulai sudah termasuk penggunaan studio. Biaya tambahan hanya kalau kamu
                menambah durasi atau properti.
              </p>
              <ButtonApp
                href={studio.packages[0] ? `/studio/${studio.slug}/booking` : "/studio"}
                block
                size="lg"
                className="mt-5"
              >
                Booking sekarang
              </ButtonApp>
              <ul className="mt-5 space-y-2 text-[13px] text-ink-soft">
                {["Konfirmasi instan", "Pembatalan gratis 48 jam", "Pembayaran saat booking"].map(
                  (t) => (
                    <li key={t} className="flex items-center gap-2">
                      <span className="text-success" aria-hidden="true">
                        ✓
                      </span>
                      {t}
                    </li>
                  ),
                )}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
