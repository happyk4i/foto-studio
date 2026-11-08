import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { useSettings } from "@/hooks/use-settings";
import { deliver } from "@/lib/cloudinary";
import { getGallery, getServices } from "@/lib/queries";

export function PortofolioPage() {
  const { settings } = useSettings();
  const { data: photos = [] } = useQuery({ queryKey: ["gallery"], queryFn: getGallery });
  const { data: services = [] } = useQuery({ queryKey: ["services"], queryFn: getServices });
  const [filter, setFilter] = useState("semua");

  const categories = useMemo(
    () => [
      { slug: "semua", name: "Semua" },
      { slug: "studio", name: "Studio" },
      ...services.map((s) => ({ slug: s.slug, name: s.name })),
    ],
    [services],
  );

  const shown = filter === "semua" ? photos : photos.filter((p) => p.category === filter);

  return (
    <section className="section">
      <div className="wrap">
        <Badge intent="primary">Portofolio</Badge>
        <h1 className="mt-3 font-serif text-[clamp(2rem,4vw,3rem)] font-normal leading-[1.1] text-ink">
          Portofolio {settings.name}
        </h1>
        <p className="mt-2 max-w-[52ch] text-[14.5px] leading-relaxed text-ink-soft">
          Sebagian hasil sesi prewedding, wisuda, dan keluarga. Foto di halaman ini adalah
          contoh; karya terbaru kami kirim lewat WhatsApp.
        </p>

        <div className="mt-6 flex gap-1.5 overflow-x-auto no-scrollbar">
          {categories.map((category) => (
            <button
              key={category.slug}
              type="button"
              aria-pressed={filter === category.slug}
              onClick={() => setFilter(category.slug)}
              className={`min-h-9 shrink-0 rounded-full border px-3.5 text-[12.5px] font-semibold transition-colors ${
                filter === category.slug
                  ? "border-primary bg-primary/12 text-primary"
                  : "border-line bg-surface text-ink-soft hover:text-ink"
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>

        {shown.length === 0 ? (
          <p className="mt-6 rounded-[var(--radius-md)] border border-dashed border-line bg-surface/60 p-6 text-[13.5px] text-ink-soft">
            Belum ada foto untuk kategori ini.
          </p>
        ) : (
          <ul className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-3">
            {shown.map((photo) => (
              <li key={photo.id} className="overflow-hidden rounded-[var(--radius-md)] border border-line bg-surface">
                <img
                  src={deliver(photo.url, 900)}
                  alt={photo.alt ?? "Foto sesi di studio"}
                  width={800}
                  height={800}
                  loading="lazy"
                  className="aspect-square w-full object-cover"
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
