import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSettings } from "@/hooks/use-settings";
import { deliver } from "@/lib/cloudinary";
import { IMG } from "@/lib/media";
import { getAddons, getGallery, getPackages, getServices } from "@/lib/queries";
import { rupiah, waLink } from "@/lib/utils";

const CATEGORY_IMG: Record<string, string> = {
  prewedding: IMG.prewedding,
  wisuda: IMG.graduation,
  keluarga: IMG.family,
  studio: IMG.studio,
};

const TESTIMONI = [
  {
    name: "Rina & Dedi",
    context: "Prewedding",
    body: "Sesi dua jam terasa santai, hasil fotonya hangat dan tidak kaku. Jadwalnya jelas sejak awal.",
  },
  {
    name: "Bagas",
    context: "Wisuda",
    body: "Datang dengan keluarga besar, tetap tertangani rapi. Cetak dan bingkainya jadi satu paket.",
  },
  {
    name: "Keluarga Pak Joko",
    context: "Foto keluarga",
    body: "Anak-anak susah diatur tapi fotografernya sabar. Hasil editnya rapi, tidak berlebihan.",
  },
];

const FAQ = [
  {
    q: "Bagaimana cara booking?",
    a: "Isi form booking di halaman Booking — pilih layanan, paket, tanggal, dan jam. Anda akan menerima kode booking, lalu kami konfirmasi lewat WhatsApp.",
  },
  {
    q: "Apakah harus bayar dulu?",
    a: "Booking dikonfirmasi setelah DP. Nominal dan metode pembayaran disepakati lewat WhatsApp, lalu dicatat di sistem studio.",
  },
  {
    q: "Bisa reschedule?",
    a: "Bisa, selama slot baru masih kosong. Hubungi WhatsApp kami minimal 24 jam sebelum jadwal.",
  },
  {
    q: "Berapa lama hasil foto jadi?",
    a: "Foto pilihan yang sudah diedit dikirim 5–7 hari kerja. File mentah menyusul setelah pelunasan.",
  },
];

export function HomePage() {
  const { settings } = useSettings();
  const { data: services = [] } = useQuery({ queryKey: ["services"], queryFn: getServices });
  const { data: packages = [] } = useQuery({ queryKey: ["packages"], queryFn: getPackages });
  const { data: addons = [] } = useQuery({ queryKey: ["addons"], queryFn: getAddons });
  const { data: gallery = [] } = useQuery({ queryKey: ["gallery"], queryFn: getGallery });

  const highlights = packages.filter((item) => item.is_active).slice(0, 4);
  const shots = gallery.slice(0, 4);

  return (
    <>
      {/* Hero */}
      <section className="section bg-hero-glow">
        <div className="wrap grid items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
          <div>
            <Badge intent="primary">Studio foto di {settings.city}</Badge>
            <h1 className="mt-4 text-[clamp(2.4rem,5.4vw,3.9rem)] font-extrabold leading-[1.04] tracking-[-0.035em] text-ink">
              Momen yang layak difoto dengan <span className="text-gradient">serius</span>.
            </h1>
            <p className="mt-4 max-w-[46ch] text-[15.5px] leading-relaxed text-ink-soft">
              {settings.tagline}. Prewedding, wisuda, dan sesi keluarga — dengan jadwal yang
              jelas dan hasil yang bisa Anda lihat sebelum memesan.
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              <Button to="/booking" size="lg">
                Ajukan jadwal
              </Button>
              <Button to="/paket" variant="secondary" size="lg">
                Lihat paket
              </Button>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-ink-soft">
              {["Studio milik sendiri", "Slot terbatas per hari", "Cetak & bingkai tersedia"].map((item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="text-success">
                    ✓
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface">
              <img
                src={IMG.hero}
                alt="Sesi foto pasangan di Mutu Studio"
                width={1200}
                height={900}
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            <div className="mt-3 rounded-[var(--radius-md)] border border-line bg-surface p-3 shadow-[0_8px_24px_rgba(0,48,95,0.12)] sm:absolute sm:-bottom-5 sm:left-4 sm:mt-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink-soft">Jam buka</p>
              <p className="text-[13px] font-bold text-ink">Senin–Sabtu · 10.00–20.00</p>
            </div>
          </div>
        </div>
      </section>

      {/* Layanan */}
      <section className="section border-t border-line bg-surface/50" aria-labelledby="layanan">
        <div className="wrap">
          <p className="text-[11.5px] font-bold uppercase tracking-[0.1em] text-primary">Layanan</p>
          <h2 id="layanan" className="mt-2 font-serif text-[clamp(1.7rem,3.4vw,2.6rem)] font-normal leading-[1.1] text-ink">
            Layanan yang bisa Anda pesan.
          </h2>

          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <li key={service.slug} className="overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface">
                <img
                  src={CATEGORY_IMG[service.slug] ?? IMG.studio}
                  alt={`Contoh foto ${service.name}`}
                  width={640}
                  height={480}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="p-4">
                  <h3 className="text-[15px] font-bold text-ink">{service.name}</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{service.description}</p>
                  <Link
                    to={`/paket?layanan=${service.slug}`}
                    className="mt-3 inline-block text-[13px] font-bold text-primary hover:text-primary-hover"
                  >
                    Lihat paket →
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Portofolio */}
      <section className="section" aria-labelledby="portofolio-title">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11.5px] font-bold uppercase tracking-[0.1em] text-primary">Portofolio</p>
              <h2 id="portofolio-title" className="mt-2 font-serif text-[clamp(1.7rem,3.4vw,2.6rem)] font-normal leading-[1.1] text-ink">
                Hasil kerja, bukan janji.
              </h2>
            </div>
            <Button to="/portofolio" variant="secondary" size="sm">
              Lihat portofolio
            </Button>
          </div>

          <ul className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {shots.map((shot) => (
              <li key={shot.id} className="overflow-hidden rounded-[var(--radius-md)] border border-line bg-surface">
                <img
                  src={deliver(shot.url, 700)}
                  alt={shot.alt ?? "Foto sesi di Mutu Studio"}
                  width={600}
                  height={600}
                  loading="lazy"
                  className="aspect-square w-full object-cover"
                />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Paket */}
      <section className="section border-t border-line bg-surface/50" aria-labelledby="paket-title">
        <div className="wrap">
          <p className="text-[11.5px] font-bold uppercase tracking-[0.1em] text-primary">Paket populer</p>
          <h2 id="paket-title" className="mt-2 font-serif text-[clamp(1.7rem,3.4vw,2.6rem)] font-normal leading-[1.1] text-ink">
            Harga jelas sejak awal.
          </h2>

          <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {highlights.map((item) => (
              <li key={item.id} className="flex flex-col rounded-[var(--radius-lg)] border border-line bg-surface p-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink-soft">
                  {item.service_slug}
                </p>
                <h3 className="mt-1 text-[15.5px] font-bold text-ink">{item.name}</h3>
                <p className="mt-2 text-[20px] font-extrabold tracking-[-0.02em] text-gradient">
                  {rupiah(item.price)}
                </p>
                <p className="text-[12.5px] text-ink-soft">{item.duration_minutes} menit</p>
                <ul className="mt-3 flex-1 space-y-1.5 text-[12.5px] text-ink-soft">
                  {item.includes.slice(0, 4).map((inc) => (
                    <li key={inc} className="flex gap-1.5">
                      <span aria-hidden="true" className="text-success">
                        ✓
                      </span>
                      {inc}
                    </li>
                  ))}
                </ul>
                <Button to={`/booking?paket=${item.id}`} size="sm" className="mt-4" block>
                  Pilih paket
                </Button>
              </li>
            ))}
          </ul>

          <p className="mt-5 text-[13px] text-ink-soft">
            Tambahan: {addons.map((a) => `${a.name} ${rupiah(a.price)}/${a.unit}`).join(" · ")}
          </p>
        </div>
      </section>

      {/* Alur */}
      <section className="section" aria-labelledby="alur-title">
        <div className="wrap">
          <p className="text-[11.5px] font-bold uppercase tracking-[0.1em] text-primary">Cara booking</p>
          <h2 id="alur-title" className="mt-2 font-serif text-[clamp(1.7rem,3.4vw,2.6rem)] font-normal leading-[1.1] text-ink">
            Tiga langkah, tanpa bolak-balik chat.
          </h2>

          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              { t: "Isi form booking", d: "Pilih layanan, paket, tanggal, dan jam. Selesai dalam satu halaman." },
              { t: "Kami konfirmasi", d: "Admin menghubungi WhatsApp Anda untuk memastikan slot dan DP." },
              { t: "Datang & sesi foto", d: "Sisanya kami urus. Hasil edit dikirim maksimal 7 hari kerja." },
            ].map((step, index) => (
              <li key={step.t} className="rounded-[var(--radius-lg)] border border-line bg-surface p-5">
                <span className="grid size-8 place-items-center rounded-full bg-primary/10 text-[13px] font-extrabold text-primary">
                  {index + 1}
                </span>
                <h3 className="mt-3 text-[15px] font-bold text-ink">{step.t}</h3>
                <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{step.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Testimoni */}
      <section className="section border-t border-line bg-surface/50" aria-labelledby="testi-title">
        <div className="wrap">
          <h2 id="testi-title" className="font-serif text-[clamp(1.7rem,3.4vw,2.6rem)] font-normal leading-[1.1] text-ink">
            Kata mereka yang sudah foto di sini.
          </h2>
          <ul className="mt-7 grid gap-4 md:grid-cols-3">
            {TESTIMONI.map((item) => (
              <li key={item.name} className="rounded-[var(--radius-lg)] border border-line bg-surface p-5">
                <p className="text-[13.5px] leading-relaxed text-ink">“{item.body}”</p>
                <p className="mt-4 text-[13px] font-bold text-ink">{item.name}</p>
                <p className="text-[12px] text-ink-soft">{item.context}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section className="section" aria-labelledby="faq-title">
        <div className="wrap max-w-[760px]">
          <h2 id="faq-title" className="font-serif text-[clamp(1.7rem,3.4vw,2.6rem)] font-normal leading-[1.1] text-ink">
            Pertanyaan yang sering muncul
          </h2>
          <div className="mt-6 divide-y divide-line border-y border-line">
            {FAQ.map((item) => (
              <details key={item.q} className="group py-4">
                <summary className="flex cursor-pointer items-center justify-between gap-4 text-[14.5px] font-bold text-ink">
                  {item.q}
                  <span aria-hidden="true" className="text-primary transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-2 max-w-[62ch] text-[13.5px] leading-relaxed text-ink-soft">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section border-t border-line">
        <div className="wrap">
          <div className="rounded-[var(--radius-lg)] bg-brand-gradient px-6 py-10 text-center shadow-[0_16px_40px_rgba(0,72,152,0.18)] sm:px-10">
            <h2 className="font-serif text-[clamp(1.6rem,3.2vw,2.4rem)] font-normal leading-[1.15] text-on-primary">
              Sudah tahu momen apa yang ingin diabadikan?
            </h2>
            <p className="mx-auto mt-3 max-w-[46ch] text-[14px] leading-relaxed text-on-primary">
              Pilih paket, ajukan jadwal, dan kami hubungi Anda lewat WhatsApp untuk konfirmasi.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Button
                to="/booking"
                size="lg"
                className="bg-surface text-primary hover:bg-surface/90"
              >
                Booking sekarang
              </Button>
              <Button
                href={waLink(settings.phone, `Halo ${settings.name}, saya ingin tanya jadwal sesi foto.`)}
                variant="ghost"
                size="lg"
                className="border border-on-primary text-on-primary hover:bg-on-primary/10 hover:text-on-primary"
              >
                Tanya lewat WhatsApp
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
