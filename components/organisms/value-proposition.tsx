import { Eyebrow } from "@/components/atoms/eyebrow";
import { SectionHeading } from "@/components/atoms/section-heading";

const BENEFITS = [
  {
    title: "Harga transparan",
    description:
      "Paket ditampilkan lengkap sejak awal, termasuk durasi dan apa yang kamu dapat.",
  },
  {
    title: "Jadwal real-time",
    description:
      "Kalender studio selalu diperbarui, jadi kamu tidak datang ke slot yang sudah terisi.",
  },
  {
    title: "Studio terverifikasi",
    description:
      "Kami cek lokasi, fasilitas, dan konsistensi hasil foto sebelum studio tampil di sini.",
  },
];

export function ValueProposition() {
  return (
    <section id="paket" className="bg-primary text-on-primary" aria-labelledby="value-title">
      <div className="wrap section">
        <div className="max-w-[30ch]">
          <Eyebrow tone="onDark">Kenapa Studioin</Eyebrow>
          <SectionHeading id="value-title" size="lg" onDark className="mt-3">
            Booking studio seharusnya terasa sesederhana memilih tanggal.
          </SectionHeading>
        </div>

        <ul className="mt-10 grid gap-4 md:grid-cols-3 md:gap-6">
          {BENEFITS.map((b) => (
            <li key={b.title} className="rounded-lg border border-on-primary/40 p-6">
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
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-on-primary">
                {b.description}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
