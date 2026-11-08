import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSettings } from "@/hooks/use-settings";
import { IMG } from "@/lib/media";
import { waLink } from "@/lib/utils";

export function TentangPage() {
  const { settings } = useSettings();

  return (
    <section className="section">
      <div className="wrap grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-14">
        <div>
          <Badge intent="primary">Tentang</Badge>
          <h1 className="mt-3 font-serif text-[clamp(2rem,4vw,3rem)] font-normal leading-[1.1] text-ink">
            {settings.name}
          </h1>
          <p className="mt-3 max-w-[52ch] text-[15px] leading-relaxed text-ink-soft">
            Studio foto di {settings.city}. Kami mengerjakan prewedding, wisuda, keluarga, dan foto
            produk dengan pendekatan yang tenang: cahaya yang cukup, arahan yang jelas, dan hasil yang
            tidak berlebihan saat diedit.
          </p>

          <dl className="mt-7 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink-soft">Alamat</dt>
              <dd className="mt-1 text-[14px] text-ink">{settings.address}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink-soft">WhatsApp</dt>
              <dd className="mt-1 text-[14px] text-ink">{settings.phone}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink-soft">Instagram</dt>
              <dd className="mt-1 text-[14px] text-ink">{settings.instagram}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink-soft">Kota</dt>
              <dd className="mt-1 text-[14px] text-ink">{settings.city}</dd>
            </div>
          </dl>

          <div className="mt-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink-soft">Jam operasional</p>
            <ul className="mt-2 divide-y divide-line rounded-[var(--radius-md)] border border-line bg-surface text-[13.5px]">
              {settings.hours.map((row) => (
                <li key={row.day} className="flex items-center justify-between px-4 py-2">
                  <span className="text-ink">{row.day}</span>
                  <span className={row.closed ? "text-error" : "text-ink-soft"}>
                    {row.closed ? "Tutup" : `${row.open} – ${row.close}`}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-7 flex flex-wrap gap-2">
            <Button to="/booking" size="lg">
              Ajukan jadwal
            </Button>
            <Button
              href={waLink(settings.phone, `Halo ${settings.name}, saya ingin tanya-tanya dulu.`)}
              variant="secondary"
              size="lg"
            >
              WhatsApp
            </Button>
          </div>
        </div>

        <div>
          <div className="overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface">
            <img
              src={IMG.studio}
              alt="Interior studio foto"
              width={1200}
              height={900}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <div className="mt-4 overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface">
            <iframe
              title={`Peta lokasi ${settings.name}`}
              src={`https://www.google.com/maps?q=${encodeURIComponent(settings.address)}&output=embed`}
              className="h-[300px] w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
