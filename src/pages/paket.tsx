import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getAddons, getPackages, getServices } from "@/lib/queries";
import { rupiah } from "@/lib/utils";

export function PaketPage() {
  const [params, setParams] = useSearchParams();
  const active = params.get("layanan") ?? "semua";

  const { data: services = [] } = useQuery({ queryKey: ["services"], queryFn: getServices });
  const { data: packages = [] } = useQuery({ queryKey: ["packages"], queryFn: getPackages });
  const { data: addons = [] } = useQuery({ queryKey: ["addons"], queryFn: getAddons });

  const shown = packages
    .filter((p) => p.is_active && (active === "semua" || p.service_slug === active))
    .sort((a, b) => a.price - b.price);

  return (
    <section className="section">
      <div className="wrap">
        <Badge intent="primary">Paket</Badge>
        <h1 className="mt-3 font-serif text-[clamp(2rem,4vw,3rem)] font-normal leading-[1.1] text-ink">
          Harga dan isi paket
        </h1>
        <p className="mt-2 max-w-[56ch] text-[14.5px] leading-relaxed text-ink-soft">
          Semua paket sudah termasuk fotografer dan file mentah. Tambahan cetak foto, bingkai, atau
          album bisa dipilih saat booking.
        </p>

        <div className="mt-6 flex gap-1.5 overflow-x-auto no-scrollbar">
          {[{ slug: "semua", name: "Semua" }, ...services].map((service) => (
            <button
              key={service.slug}
              type="button"
              aria-pressed={active === service.slug}
              onClick={() => setParams(service.slug === "semua" ? {} : { layanan: service.slug })}
              className={`min-h-9 shrink-0 rounded-full border px-3.5 text-[12.5px] font-semibold transition-colors ${
                active === service.slug
                  ? "border-primary bg-primary/12 text-primary"
                  : "border-line bg-surface text-ink-soft hover:text-ink"
              }`}
            >
              {service.name}
            </button>
          ))}
        </div>

        <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((item) => (
            <li key={item.id} className="flex flex-col rounded-[var(--radius-lg)] border border-line bg-surface p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink-soft">
                {item.service_slug}
              </p>
              <h2 className="mt-1 text-[16px] font-bold text-ink">{item.name}</h2>
              <p className="mt-2 text-[21px] font-extrabold tracking-[-0.02em] text-gradient">
                {rupiah(item.price)}
              </p>
              <p className="text-[12.5px] text-ink-soft">{item.duration_minutes} menit</p>
              <ul className="mt-3 flex-1 space-y-1.5 text-[13px] text-ink-soft">
                {item.includes.map((inc) => (
                  <li key={inc} className="flex gap-1.5">
                    <span aria-hidden="true" className="text-success">
                      ✓
                    </span>
                    {inc}
                  </li>
                ))}
              </ul>
              <Button to={`/booking?paket=${item.id}`} size="sm" className="mt-4" block>
                Booking paket ini
              </Button>
            </li>
          ))}
        </ul>

        <section className="mt-10" aria-labelledby="addon-title">
          <h2 id="addon-title" className="font-serif text-[clamp(1.4rem,2.4vw,1.9rem)] font-normal text-ink">
            Tambahan
          </h2>
          <p className="mt-1 text-[13.5px] text-ink-soft">
            Bisa dipilih saat booking atau ditambahkan kemudian oleh admin.
          </p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-3">
            {addons
              .filter((addon) => addon.is_active)
              .map((addon) => (
                <li key={addon.id} className="rounded-[var(--radius-md)] border border-line bg-surface p-4">
                  <p className="text-[14px] font-bold text-ink">{addon.name}</p>
                  <p className="mt-1 text-[15px] font-extrabold text-primary">{rupiah(addon.price)}</p>
                  <p className="text-[12px] text-ink-soft">per {addon.unit}</p>
                </li>
              ))}
          </ul>
        </section>
      </div>
    </section>
  );
}
