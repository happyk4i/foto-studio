import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSettings } from "@/hooks/use-settings";
import { waLink } from "@/lib/utils";

export function KontakPage() {
  const { settings } = useSettings();

  return (
    <section className="section">
      <div className="wrap max-w-[760px]">
        <Badge intent="primary">Kontak</Badge>
        <h1 className="mt-3 font-serif text-[clamp(2rem,4vw,3rem)] font-normal leading-[1.1] text-ink">
          Hubungi {settings.name}
        </h1>
        <p className="mt-2 text-[14.5px] leading-relaxed text-ink-soft">
          Paling cepat lewat WhatsApp. Untuk jadwal pasti, isi form booking agar slot Anda langsung
          tercatat di sistem kami.
        </p>

        <ul className="mt-7 grid gap-3 sm:grid-cols-2">
          <li className="rounded-[var(--radius-lg)] border border-line bg-surface p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink-soft">WhatsApp</p>
            <p className="mt-1 text-[15px] font-bold text-ink">{settings.phone}</p>
            <Button
              href={waLink(settings.phone, `Halo ${settings.name}, saya ingin bertanya soal sesi foto.`)}
              size="sm"
              className="mt-3"
            >
              Chat sekarang
            </Button>
          </li>

          <li className="rounded-[var(--radius-lg)] border border-line bg-surface p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink-soft">Instagram</p>
            <p className="mt-1 text-[15px] font-bold text-ink">{settings.instagram}</p>
            <Button to="/portofolio" variant="secondary" size="sm" className="mt-3">
              Lihat portofolio
            </Button>
          </li>

          <li className="rounded-[var(--radius-lg)] border border-line bg-surface p-5 sm:col-span-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink-soft">Alamat</p>
            <p className="mt-1 text-[15px] font-bold text-ink">{settings.address}</p>
            <p className="mt-1 text-[13px] text-ink-soft">
              Senin–Sabtu 10.00–20.00 · Minggu tutup
            </p>
          </li>
        </ul>

        <div className="mt-6 overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface">
          <iframe
            title={`Peta lokasi ${settings.name}`}
            src={`https://www.google.com/maps?q=${encodeURIComponent(settings.address)}&output=embed`}
            className="h-[320px] w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </section>
  );
}
