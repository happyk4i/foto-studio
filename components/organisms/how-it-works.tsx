import { ButtonApp } from "@/components/atoms/button-app";
import { Eyebrow } from "@/components/atoms/eyebrow";
import { SectionHeading } from "@/components/atoms/section-heading";
import { IMG, photo } from "@/lib/media";

const STEPS = [
  {
    title: "Pilih kebutuhanmu",
    description: "Pilih jenis sesi, lokasi, dan tanggal yang kamu inginkan.",
  },
  {
    title: "Bandingkan studio",
    description: "Lihat foto, fasilitas, paket, dan ulasan asli dari pelanggan.",
  },
  {
    title: "Booking dengan tenang",
    description: "Pilih jadwal dan konfirmasi tanpa biaya tersembunyi.",
  },
];

const DAYS = [
  { d: "Sen", n: "10" },
  { d: "Sel", n: "11" },
  { d: "Rab", n: "12" },
  { d: "Kam", n: "13" },
  { d: "Jum", n: "14" },
  { d: "Sab", n: "15" },
  { d: "Min", n: "16" },
];

function CalendarPreview() {
  return (
    <div className="mt-10 overflow-hidden rounded-xl border border-line bg-surface shadow-[var(--shadow-float)]">
      <div className="grid md:grid-cols-[1.05fr_1fr]">
        <div className="relative min-h-[240px] md:min-h-[300px]">
          <img
            src={photo(IMG.setDesign, 900)}
            alt="Set dekorasi dengan kursi dan rangkaian bunga di area studio"
            width={900}
            height={600}
            loading="lazy"
            className="absolute inset-0 size-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/25 to-transparent" />
          <div className="relative flex h-full flex-col justify-end p-6 text-on-primary">
            <span className="mb-2 inline-flex w-max items-center gap-1.5 rounded-full bg-on-primary/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.06em] backdrop-blur-sm">
              <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
              Tersedia hari ini
            </span>
            <h3 className="text-[20px] font-extrabold tracking-[-0.02em]">Studio Senja</h3>
            <p className="mt-0.5 text-[13px] opacity-85">Jakarta Selatan · 4,9 (128 ulasan)</p>
            <p className="mt-3 text-[13px] opacity-85">
              Mulai <span className="text-[16px] font-extrabold text-on-primary">Rp350.000</span> /
              sesi 2 jam
            </p>
          </div>
        </div>

        <div className="p-6 md:p-7">
          <div className="flex items-center justify-between">
            <p className="text-[12px] font-bold uppercase tracking-[0.06em] text-ink-soft">
              Ketersediaan
            </p>
            <p className="text-[12.5px] font-semibold text-ink">November 2026</p>
          </div>

          <ul className="mt-4 grid grid-cols-7 gap-1.5">
            {DAYS.map((day, i) => {
              const selected = i === 3;
              const disabled = i === 1;
              return (
                <li key={day.d}>
                  <div
                    aria-hidden="true"
                    className={`flex flex-col items-center rounded-md border py-2 text-center ${
                      selected
                        ? "border-primary bg-primary text-on-primary"
                        : disabled
                          ? "border-line/60 text-ink-soft/40"
                          : "border-line bg-surface-muted/40 text-ink"
                    }`}
                  >
                    <span className="text-[10px] font-semibold uppercase">{day.d}</span>
                    <span className="mt-0.5 text-[14px] font-bold">{day.n}</span>
                    <span
                      className={`mt-1 size-1 rounded-full ${
                        selected ? "bg-on-primary" : disabled ? "bg-transparent" : "bg-success"
                      }`}
                    />
                  </div>
                </li>
              );
            })}
          </ul>

          <p className="mt-5 text-[12px] font-bold uppercase tracking-[0.06em] text-ink-soft">
            Jam tersedia
          </p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {["09.00", "11.00", "13.00", "16.00"].map((t, i) => (
              <li key={t}>
                <span
                  aria-hidden="true"
                  className={`inline-flex min-h-9 items-center rounded-full border px-3 text-[12.5px] font-semibold ${
                    i === 2
                      ? "border-primary bg-primary/8 text-primary"
                      : "border-line bg-surface text-ink-soft"
                  }`}
                >
                  {t}
                </span>
              </li>
            ))}
          </ul>

          <ButtonApp href="/studio/studio-senja" block className="mt-6" size="md">
            Booking jadwal ini
          </ButtonApp>
        </div>
      </div>
    </div>
  );
}

export function HowItWorks() {
  return (
    <section id="cara-kerja" className="section bg-surface/60" aria-labelledby="how-title">
      <div className="wrap">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <Eyebrow>Cara kerja</Eyebrow>
            <SectionHeading id="how-title" className="mt-3 max-w-[20ch]">
              Dari cari sampai booking, semuanya jelas.
            </SectionHeading>
          </div>
          <p className="max-w-[32ch] text-[14.5px] leading-relaxed text-ink-soft">
            Tiga langkah singkat. Tidak perlu tanya-tanya lewat chat atau menunggu balasan admin.
          </p>
        </div>

        <ol className="mt-10 grid gap-6 md:grid-cols-3 md:gap-8">
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <div className="flex items-center gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full border border-primary/25 bg-primary/8 font-serif text-[16px] text-primary">
                  {i + 1}
                </span>
                <span
                  aria-hidden="true"
                  className="h-px flex-1 bg-gradient-to-r from-line to-transparent"
                />
              </div>
              <h3 className="mt-4 text-[17px] font-bold tracking-[-0.01em]">{s.title}</h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-soft">{s.description}</p>
            </li>
          ))}
        </ol>

        <CalendarPreview />
      </div>
    </section>
  );
}
