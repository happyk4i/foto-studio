import { Eyebrow } from "@/components/atoms/eyebrow";
import { SectionHeading } from "@/components/atoms/section-heading";
import { TestimonialCard } from "@/components/molecules/testimonial-card";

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
            <Eyebrow>Testimoni</Eyebrow>
            <SectionHeading id="testi-title" className="mt-3">
              Mereka sudah menemukan tempatnya.
            </SectionHeading>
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
              <TestimonialCard {...t} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
