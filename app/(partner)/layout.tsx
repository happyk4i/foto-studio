import { redirect } from "next/navigation";
import { Wordmark } from "@/components/atoms/wordmark";
import { getPartnerContext } from "@/lib/queries/partner";

const NAV = [
  { label: "Ringkasan", href: "/partner" },
  { label: "Studio", href: "/partner/studio" },
  { label: "Foto", href: "/partner/foto" },
  { label: "Paket", href: "/partner/paket" },
  { label: "Booking", href: "/partner/booking" },
];

export default async function PartnerLayout({ children }: { children: React.ReactNode }) {
  const ctx = await getPartnerContext();
  if (!ctx) redirect("/masuk?next=/partner");
  if (!ctx.profile || (ctx.profile.role !== "partner" && ctx.profile.role !== "admin")) {
    redirect("/akun");
  }

  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-line bg-surface/80">
        <div className="wrap flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Wordmark />
            <span className="hidden rounded-full border border-primary/30 bg-primary/8 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.06em] text-primary sm:inline">
              Partner
            </span>
          </div>
          <div className="flex items-center gap-1">
            {ctx.studio?.slug && (
              <a
                href={`/studio/${ctx.studio.slug}`}
                className="hidden min-h-10 items-center rounded-full px-3 text-[13px] font-semibold text-ink-soft hover:bg-surface-muted hover:text-ink sm:flex"
              >
                Lihat halaman publik ↗
              </a>
            )}
            <a
              href="/akun"
              className="grid min-h-10 place-items-center rounded-full px-3 text-[13px] font-semibold text-ink-soft hover:bg-surface-muted hover:text-ink"
            >
              Akun saya
            </a>
          </div>
        </div>
      </header>

      <div className="wrap grid gap-6 py-8 lg:grid-cols-[220px_1fr] lg:gap-10">
        <aside>
          <nav aria-label="Navigasi partner" className="flex gap-1 overflow-x-auto no-scrollbar lg:flex-col">
            {NAV.map((n) => (
              <a
                key={n.href}
                href={n.href}
                className="flex min-h-11 shrink-0 items-center rounded-lg px-3 text-[13.5px] font-semibold text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink"
              >
                {n.label}
              </a>
            ))}
          </nav>
          {ctx.studio && (
            <div className="mt-5 hidden rounded-lg border border-line bg-surface p-4 lg:block">
              <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink-soft">Studio</p>
              <p className="mt-1 text-[14px] font-bold text-ink">{ctx.studio.name}</p>
              <p className="text-[12.5px] text-ink-soft">{ctx.studio.city}</p>
              <p className="mt-2 text-[12px] text-ink-soft">
                Status:{" "}
                <span className={ctx.studio.status === "published" ? "text-success" : "text-warning"}>
                  {ctx.studio.status}
                </span>
              </p>
            </div>
          )}
        </aside>
        <main>{children}</main>
      </div>
    </div>
  );
}
