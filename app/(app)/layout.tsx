import { Wordmark } from "@/components/atoms/wordmark";

const NAV = [
  { label: "Booking saya", href: "/akun" },
  { label: "Cari studio", href: "/studio" },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-line bg-surface/70">
        <div className="wrap flex h-16 items-center justify-between">
          <Wordmark />
          <nav aria-label="Navigasi akun" className="flex gap-1">
            {NAV.map((n) => (
              <a
                key={n.href}
                href={n.href}
                className="grid min-h-10 place-items-center rounded-full px-4 text-[13.5px] font-semibold text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink"
              >
                {n.label}
              </a>
            ))}
          </nav>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
