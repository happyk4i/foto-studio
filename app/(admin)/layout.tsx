import { redirect } from "next/navigation";
import { Wordmark } from "@/components/atoms/wordmark";
import { getAdminContext } from "@/lib/queries/admin";
import { createClient } from "@/lib/supabase/server";

const NAV = [
  { label: "Ringkasan", href: "/admin" },
  { label: "Booking", href: "/admin/booking" },
  { label: "Transaksi", href: "/admin/transaksi" },
  { label: "Pendapatan", href: "/admin/pendapatan" },
  { label: "Katalog", href: "/admin/katalog" },
  { label: "Ulasan", href: "/admin/ulasan" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await getAdminContext();
  if (!admin) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    redirect(user ? "/akun" : "/masuk?next=/admin");
  }

  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-line bg-surface/80">
        <div className="wrap flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Wordmark />
            <span className="rounded-full border border-ink/25 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.06em] text-ink">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-1">
            <a
              href="/studio"
              className="hidden min-h-10 items-center rounded-full px-3 text-[13px] font-semibold text-ink-soft hover:bg-surface-muted hover:text-ink sm:flex"
            >
              Lihat situs ↗
            </a>
            <a
              href="/akun"
              className="grid min-h-10 place-items-center rounded-full px-3 text-[13px] font-semibold text-ink-soft hover:bg-surface-muted hover:text-ink"
            >
              Akun saya
            </a>
          </div>
        </div>
      </header>

      <div className="wrap grid gap-6 py-8 lg:grid-cols-[200px_1fr] lg:gap-10">
        <aside>
          <nav aria-label="Navigasi admin" className="flex gap-1 overflow-x-auto no-scrollbar lg:flex-col">
            {NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="flex min-h-11 shrink-0 items-center rounded-lg px-3 text-[13.5px] font-semibold text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </aside>
        <main>{children}</main>
      </div>
    </div>
  );
}
