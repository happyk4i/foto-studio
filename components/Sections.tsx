import { IMG, photo } from "./media";

/* ────────────────────────────────────────────────────────────
   Trust strip
   ──────────────────────────────────────────────────────────── */
export function TrustStrip() {
  const stats = [
    { value: "240+", label: "studio terverifikasi" },
    { value: "18", label: "kota di Indonesia" },
    { value: "4,9/5", label: "rata-rata ulasan pelanggan" },
  ];
  return (
    <section className="border-y border-line bg-surface/70" aria-label="Bukti kepercayaan">
      <div className="wrap flex flex-col items-center gap-6 py-7 md:flex-row md:justify-between">
        <p className="max-w-[44ch] text-center text-[13.5px] leading-relaxed text-ink-soft md:text-left">
          Dipilih untuk momen penting oleh fotografer, pasangan, keluarga, dan kreator.
        </p>
        <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
          {stats.map((s) => (
            <li key={s.label} className="text-center">
              <span className="block font-serif text-[24px] leading-none text-ink">{s.value}</span>
              <span className="mt-1 block text-[11.5px] font-semibold uppercase tracking-[0.06em] text-ink-soft">
                {s.label}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────
   Use cases
   ──────────────────────────────────────────────────────────── */
const USE_CASES = [
  {
    title: "Prewedding",
    desc: "Rayakan cerita kalian sebelum hari besar.",
    img: IMG.prewedding,
    alt: "Pasangan pengantin berjalan di antara tamu undangan",
  },
  {
    title: "Wisuda",
    desc: "Abadikan pencapaian yang sudah diperjuangkan.",
    img: IMG.graduation,
    alt: "Wisudawan melempar toga ke udara saat matahari terbenam",
  },
  {
    title: "Keluarga",
    desc: "Simpan momen hangat bersama orang tersayang.",
    img: IMG.family,
    alt: "Ayah menggendong anak dalam sesi foto keluarga",
  },
  {
    title: "Produk & Brand",
    desc: "Tampilkan karya dengan visual yang lebih kuat.",
    img: IMG.product,
    alt: "Gelas minuman dipotret di latar coral untuk katalog produk",
  },
];

export function UseCases() {
  return (
    <section className="section" aria-labelledby="usecase-title">
      <div className="wrap">
        <div className="max-w-[52ch]">
          <p className="eyebrow">Untuk momen apa pun</p>
          <h2
            id="usecase-title"
            className="mt-3 font-serif text-[clamp(2rem,4vw,3.25rem)] font-normal leading-[1.1] text-ink"
          >
            Satu tempat untuk berbagai cerita.
          </h2>
        </div>

        <ul className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {USE_CASES.map((u) => (
            <li key={u.title}>
              <article className="group h-full overflow-hidden rounded-lg border border-line bg-surface transition-all duration-200 hover:-translate-y-1 hover:shadow-[var(--shadow-float)]">
                <div className="overflow-hidden">
                  <img
                    src={photo(u.img, 640)}
                    alt={u.alt}
                    width={640}
                    height={480}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="p-5">
                  <h3 className="text-[17px] font-bold tracking-[-0.01em]">{u.title}</h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-soft">{u.desc}</p>
                  <a
                    href="#studio"
                    className="mt-4 inline-flex min-h-9 items-center gap-1.5 text-[13px] font-bold text-primary transition-colors hover:text-primary-hover"
                  >
                    Cari studio
                    <span aria-hidden="true">→</span>
                  </a>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────
   How it works + product preview
   ──────────────────────────────────────────────────────────── */
const STEPS = [
  {
    title: "Pilih kebutuhanmu",
    desc: "Pilih jenis sesi, lokasi, dan tanggal yang kamu inginkan.",
  },
  {
    title: "Bandingkan studio",
    desc: "Lihat foto, fasilitas, paket, dan ulasan asli dari pelanggan.",
  },
  {
    title: "Booking dengan tenang",
    desc: "Pilih jadwal dan konfirmasi tanpa biaya tersembunyi.",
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
        {/* studio summary */}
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

        {/* availability */}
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

          <a
            href="#studio"
            className="mt-6 flex min-h-11 w-full items-center justify-center rounded-full bg-primary text-[13.5px] font-bold text-on-primary transition-colors hover:bg-primary-hover"
          >
            Booking jadwal ini
          </a>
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
            <p className="eyebrow">Cara kerja</p>
            <h2
              id="how-title"
              className="mt-3 max-w-[20ch] font-serif text-[clamp(2rem,4vw,3.25rem)] font-normal leading-[1.1] text-ink"
            >
              Dari cari sampai booking, semuanya jelas.
            </h2>
          </div>
          <p className="max-w-[32ch] text-[14.5px] leading-relaxed text-ink-soft">
            Tiga langkah singkat. Tidak perlu tanya-tanya lewat chat atau menunggu balasan admin.
          </p>
        </div>

        <ol className="mt-10 grid gap-6 md:grid-cols-3 md:gap-8">
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative">
              <div className="flex items-center gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full border border-primary/25 bg-primary/8 font-serif text-[16px] text-primary">
                  {i + 1}
                </span>
                <span
                  aria-hidden="true"
                  className="h-px flex-1 bg-gradient-to-r from-line to-transparent md:block"
                />
              </div>
              <h3 className="mt-4 text-[17px] font-bold tracking-[-0.01em]">{s.title}</h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-soft">{s.desc}</p>
            </li>
          ))}
        </ol>

        <CalendarPreview />
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────
   Value proposition
   ──────────────────────────────────────────────────────────── */
const BENEFITS = [
  {
    title: "Harga transparan",
    desc: "Paket ditampilkan lengkap sejak awal, termasuk durasi dan apa yang kamu dapat.",
  },
  {
    title: "Jadwal real-time",
    desc: "Kalender studio selalu diperbarui, jadi kamu tidak datang ke slot yang sudah terisi.",
  },
  {
    title: "Studio terverifikasi",
    desc: "Kami cek lokasi, fasilitas, dan konsistensi hasil foto sebelum studio tampil di sini.",
  },
];

export function ValueProp() {
  return (
    <section id="paket" className="bg-primary text-on-primary" aria-labelledby="value-title">
      <div className="wrap section">
        <div className="max-w-[30ch]">
          <p className="eyebrow text-on-primary">Kenapa Studioin</p>
          <h2
            id="value-title"
            className="mt-3 font-serif text-[clamp(1.9rem,3.6vw,2.9rem)] font-normal leading-[1.12]"
          >
            Booking studio seharusnya terasa sesederhana memilih tanggal.
          </h2>
        </div>

        <ul className="mt-10 grid gap-4 md:grid-cols-3 md:gap-6">
          {BENEFITS.map((b) => (
            <li
              key={b.title}
              className="rounded-lg border border-on-primary/40 p-6"
            >
              <span className="grid size-9 place-items-center rounded-full bg-on-primary/15">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="m5 12.5 4.5 4.5L19 7.5"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <h3 className="mt-4 text-[16px] font-bold">{b.title}</h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-on-primary">{b.desc}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────
   Testimonials
   ──────────────────────────────────────────────────────────── */
const TESTIMONIALS = [
  {
    quote:
      "Kami bisa membandingkan beberapa studio tanpa harus membuka banyak chat. Semua harga dan fasilitasnya kelihatan di satu halaman.",
    name: "Anindya Prameswari",
    role: "Prewedding · Jakarta",
    initials: "AP",
  },
  {
    quote:
      "Paket wisudanya jelas, tempatnya sesuai foto, dan proses booking cepat. Datang tinggal foto, tidak ada biaya tambahan.",
    name: "Rizky Aditya",
    role: "Wisuda · Bandung",
    initials: "RA",
  },
  {
    quote:
      "Studioin membantu kami menemukan studio yang cocok untuk konsep brand, lengkap dengan contoh hasil foto produknya.",
    name: "Sari Kusuma",
    role: "Produk & Brand · Surabaya",
    initials: "SK",
  },
];

export function Testimonials() {
  return (
    <section id="testimoni" className="section" aria-labelledby="testi-title">
      <div className="wrap">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">Testimoni</p>
            <h2
              id="testi-title"
              className="mt-3 font-serif text-[clamp(2rem,4vw,3.25rem)] font-normal leading-[1.1] text-ink"
            >
              Mereka sudah menemukan tempatnya.
            </h2>
          </div>
          <p className="flex items-center gap-2 text-[13px] font-semibold text-ink-soft">
            <span className="text-warning" aria-hidden="true">
              ★★★★★
            </span>
            <span>4,9 dari 1.284 ulasan terverifikasi</span>
          </p>
        </div>

        <ul className="mt-9 grid gap-5 md:grid-cols-3 lg:gap-6">
          {TESTIMONIALS.map((t) => (
            <li key={t.name}>
              <figure className="flex h-full flex-col rounded-lg border border-line bg-surface p-6">
                <span aria-hidden="true" className="font-serif text-[32px] leading-none text-primary/35">
                  “
                </span>
                <blockquote className="-mt-2 text-[15px] leading-relaxed text-ink">
                  {t.quote}
                </blockquote>
                <figcaption className="mt-auto flex items-center gap-3 border-t border-line pt-5 mt-6">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-muted text-[13px] font-bold text-primary">
                    {t.initials}
                  </span>
                  <span>
                    <span className="block text-[13.5px] font-bold text-ink">{t.name}</span>
                    <span className="block text-[12px] text-ink-soft">{t.role}</span>
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────
   FAQ
   ──────────────────────────────────────────────────────────── */
const FAQS = [
  {
    q: "Apakah saya bisa membatalkan booking?",
    a: "Bisa. Pembatalan gratis sampai 48 jam sebelum jadwal sesi. Setelah itu, studio bisa mengenakan biaya administrasi sesuai kebijakan masing-masing, dan jumlahnya selalu ditampilkan sebelum kamu konfirmasi.",
  },
  {
    q: "Bagaimana cara memilih studio yang cocok?",
    a: "Mulai dari jenis sesimu, lalu bandingkan foto, fasilitas, kapasitas ruangan, dan ulasan pelanggan. Setiap studio punya halaman detail dengan contoh hasil foto dan daftar paket.",
  },
  {
    q: "Apakah harga sudah termasuk fotografer?",
    a: "Di halaman setiap paket tertulis jelas apa saja yang termasuk: durasi, fotografer, properti, dan jumlah hasil edit. Paket tanpa fotografer ditandai “self-service” agar tidak ada kejutan.",
  },
  {
    q: "Bagaimana jika jadwal saya berubah?",
    a: "Kamu bisa mengajukan jadwal ulang dari halaman booking, maksimal 24 jam sebelum sesi. Studio akan mengonfirmasi slot baru lewat email dan notifikasi.",
  },
  {
    q: "Apakah studio sudah terverifikasi?",
    a: "Ya. Sebelum tampil, kami memeriksa alamat, fasilitas, dan konsistensi hasil foto. Studio dengan ulasan bermasalah berulang akan ditinjau ulang atau diturunkan dari daftar.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="section border-t border-line" aria-labelledby="faq-title">
      <div className="wrap grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow">FAQ</p>
          <h2
            id="faq-title"
            className="mt-3 font-serif text-[clamp(2rem,4vw,3.25rem)] font-normal leading-[1.1] text-ink"
          >
            Pertanyaan yang sering ditanyakan
          </h2>
          <p className="mt-4 max-w-[34ch] text-[14.5px] leading-relaxed text-ink-soft">
            Belum ketemu jawabannya? Tim kami siap membantu lewat email setiap hari kerja, 09.00–18.00
            WIB.
          </p>
          <a
            href="#bantuan"
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface px-5 text-[13.5px] font-semibold transition-colors hover:border-ink/25 hover:bg-surface-muted"
          >
            Hubungi tim Studioin
          </a>
        </div>

        <div className="divide-y divide-line border-y border-line">
          {FAQS.map((f, i) => (
            <details key={f.q} className="group" open={i === 0}>
              <summary className="flex min-h-[60px] items-center justify-between gap-4 py-4 text-left text-[15px] font-bold text-ink">
                {f.q}
                <span
                  aria-hidden="true"
                  className="grid size-7 shrink-0 place-items-center rounded-full border border-line text-primary transition-transform duration-200 group-open:rotate-45"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                    <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                  </svg>
                </span>
              </summary>
              <div className="faq-panel pb-5 pr-10 text-[14px] leading-relaxed text-ink-soft">
                {f.a}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────
   Final CTA
   ──────────────────────────────────────────────────────────── */
export function FinalCta() {
  return (
    <section className="section pt-0" aria-labelledby="cta-title">
      <div className="wrap">
        <div className="relative overflow-hidden rounded-xl">
          <img
            src={photo(IMG.sunset, 1600)}
            alt="Siluet orang menikmati matahari terbenam di tepi air"
            width={1600}
            height={900}
            loading="lazy"
            className="absolute inset-0 size-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-background via-background/88 to-background/25"
          />
          <div className="relative px-6 py-14 md:px-12 md:py-20 lg:px-16 lg:py-24">
            <div className="max-w-[30ch]">
              <h2
                id="cta-title"
                className="font-serif text-[clamp(1.9rem,3.8vw,3.1rem)] font-normal leading-[1.08] text-ink"
              >
                Sudah tahu momen apa yang ingin kamu abadikan?
              </h2>
              <p className="mt-4 max-w-[38ch] text-[15px] leading-relaxed text-ink-soft">
                Mulai dari studio yang tepat, lalu biarkan sisanya terasa lebih mudah.
              </p>
              <a
                href="#studio"
                className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-7 text-[15px] font-bold text-on-primary shadow-[var(--shadow-float)] transition-all duration-200 hover:bg-primary-hover hover:shadow-[var(--shadow-lift)]"
              >
                Cari Studio Sekarang
                <span aria-hidden="true">→</span>
              </a>
              <p className="mt-3 text-[12.5px] text-ink-soft">
                Gratis untuk mencari dan membandingkan. Pembayaran hanya saat booking.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────
   Footer
   ──────────────────────────────────────────────────────────── */
const FOOTER_LINKS = [
  { title: "Produk", items: ["Cari Studio", "Paket & Harga", "Cara Kerja", "Jadi Partner"] },
  { title: "Bantuan", items: ["Pusat Bantuan", "Status Booking", "Kebijakan Refund", "Hubungi Kami"] },
  { title: "Tentang", items: ["Tentang Studioin", "Blog", "Karier", "Kontak Media"] },
  {
    title: "Kebijakan Privasi",
    items: ["Perlindungan Data", "Syarat & Ketentuan", "Kebijakan Cookie"],
  },
];

export function Footer() {
  return (
    <footer className="bg-ink text-on-primary/70">
      <div className="wrap py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.35fr_repeat(4,1fr)] lg:gap-8">
          <div className="max-w-[34ch]">
            <a href="#atas" className="flex items-center gap-2.5 text-[19px] font-extrabold tracking-[-0.03em] text-on-primary">
              <span className="grid size-8 place-items-center rounded-[10px] bg-primary text-on-primary">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
                  <path d="M12 7.2 16 14.4H8L12 7.2Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                </svg>
              </span>
              Studioin
            </a>
            <p className="mt-4 text-[13.5px] leading-relaxed">
              Platform booking studio foto untuk prewedding, wisuda, keluarga, produk, dan momen
              penting lainnya. Harga jelas, jadwal nyata, studio terverifikasi.
            </p>
            <ul className="mt-5 flex gap-2">
              {["Instagram", "TikTok", "Pinterest"].map((s) => (
                <li key={s}>
                  <a
                    href="#sosial"
                    className="inline-flex min-h-9 items-center rounded-full border border-on-primary/20 px-3 text-[12px] font-semibold text-on-primary/80 transition-colors hover:border-on-primary/40 hover:text-on-primary"
                  >
                    {s}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {FOOTER_LINKS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h3 className="text-[12px] font-bold uppercase tracking-[0.06em] text-on-primary">
                {col.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {col.items.map((item) => (
                  <li key={item}>
                    <a
                      href="#tautan"
                      className="text-[13.5px] transition-colors hover:text-on-primary"
                    >
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-on-primary/15 pt-6 text-[12.5px] sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Studioin. Semua hak dilindungi.</p>
          <p>Dibuat di Indonesia · Jakarta, Bandung, Yogyakarta</p>
        </div>
      </div>
    </footer>
  );
}
