import { IMG, photo } from "./media";

function Check() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="m5 12.5 4.5 4.5L19 7.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

type FloatCardProps = {
  icon: React.ReactNode;
  title: string;
  sub: string;
  className: string;
  tone?: "success" | "primary" | "warning";
};

function FloatCard({ icon, title, sub, className, tone = "primary" }: FloatCardProps) {
  const tones = {
    success: "bg-success/10 text-success",
    primary: "bg-surface-muted text-primary",
    warning: "bg-warning/12 text-warning",
  } as const;

  return (
    <div
      className={`absolute z-20 flex items-center gap-2.5 rounded-2xl border border-line bg-surface/95 p-2.5 pr-3.5 shadow-[var(--shadow-float)] backdrop-blur-sm ${className}`}
    >
      <span className={`grid size-9 shrink-0 place-items-center rounded-full ${tones[tone]}`}>
        {icon}
      </span>
      <div className="leading-tight">
        <p className="text-[12.5px] font-bold text-ink">{title}</p>
        <p className="text-[11.5px] text-ink-soft">{sub}</p>
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <section className="relative overflow-hidden" aria-labelledby="hero-title">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-52 right-[8%] size-[560px] rounded-full bg-surface-muted opacity-70 blur-3xl"
      />

      <div className="wrap relative grid items-center gap-12 py-10 md:py-14 lg:grid-cols-[1.04fr_1fr] lg:gap-14 lg:py-20">
        {/* ── Copy ───────────────────────────────────────────── */}
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-[12px] font-bold tracking-[0.02em] text-ink-soft">
            <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
            Untuk momen yang ingin diingat
          </p>

          <h1
            id="hero-title"
            className="mt-5 text-[clamp(2.6rem,6vw,5rem)] font-extrabold leading-[1.04] tracking-[-0.04em] text-ink"
          >
            Temukan Studio Foto untuk{" "}
            <span className="text-primary">Momen Terbaikmu.</span>
          </h1>

          <p className="mt-5 max-w-[46ch] text-[16.5px] leading-relaxed text-ink-soft md:text-[17.5px]">
            Bandingkan studio, lihat paket, cek jadwal, dan booking sesi foto tanpa ribet.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href="#studio"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-7 text-[15px] font-bold text-on-primary shadow-[var(--shadow-float)] transition-all duration-200 hover:bg-primary-hover hover:shadow-[var(--shadow-lift)]"
            >
              Cari Studio Sekarang
              <span aria-hidden="true">→</span>
            </a>
            <a
              href="#cara-kerja"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-line bg-surface px-6 text-[15px] font-semibold text-ink transition-colors duration-200 hover:border-ink/25 hover:bg-surface-muted"
            >
              Lihat cara kerjanya
            </a>
          </div>

          <ul className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2.5">
            {[
              "Studio terverifikasi",
              "Harga transparan",
              "Booking tanpa chat panjang",
            ].map((t) => (
              <li key={t} className="flex items-center gap-1.5 text-[13px] font-semibold text-ink-soft">
                <span className="text-success">
                  <Check />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>

        {/* ── Photography collage ────────────────────────────── */}
        <div className="relative mx-auto w-full max-w-[520px] lg:max-w-none">
          <div className="grid grid-cols-2 gap-3 md:gap-4">
            <div className="row-span-2 overflow-hidden rounded-[20px]">
              <img
                src={photo(IMG.couple, 800)}
                alt="Pasangan pengantin berpelukan dalam sesi foto prewedding"
                width={800}
                height={1067}
                className="size-full object-cover"
                loading="eager"
              />
            </div>
            <div className="overflow-hidden rounded-[20px]">
              <img
                src={photo(IMG.grads, 600)}
                alt="Wisudawan merayakan kelulusan di halaman kampus"
                width={600}
                height={450}
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            <div className="overflow-hidden rounded-[20px]">
              <img
                src={photo(IMG.photographer, 600)}
                alt="Fotografer memegang kamera profesional saat sesi pemotretan"
                width={600}
                height={450}
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>

          {/* cream → blush fade near the bottom */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-40 rounded-b-[20px] bg-gradient-to-t from-background via-background/70 to-transparent"
          />

          <FloatCard
            className="left-1 top-[16%] hidden sm:flex"
            tone="success"
            title="Studio tersedia"
            sub="Besok, 10.00"
            icon={
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3.5" y="5" width="17" height="15" rx="3" stroke="currentColor" strokeWidth="1.8" />
                <path d="M8 3v4M16 3v4M3.5 10h17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            }
          />
          <FloatCard
            className="-right-1 top-[44%] hidden sm:flex sm:-right-3"
            title="Booking berhasil"
            sub="Studio Senja — 2 jam"
            icon={
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.8" />
                <path d="m8.5 12 2.4 2.4L15.8 9.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            }
          />
          <FloatCard
            className="bottom-5 left-4 sm:bottom-6 sm:left-8"
            tone="warning"
            title="Paket mulai dari"
            sub="Rp350.000"
            icon={
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M12 4.5v15M15.5 8.2c0-1.5-1.6-2.2-3.5-2.2s-3.5.7-3.5 2.4c0 1.8 1.6 2.3 3.5 2.6 1.9.3 3.5.9 3.5 2.7 0 1.7-1.6 2.4-3.5 2.4s-3.5-.8-3.5-2.3"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            }
          />
        </div>
      </div>
    </section>
  );
}
