import { Link, NavLink } from "react-router-dom";
import { useState } from "react";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Galeri", to: "/galeri" },
  { label: "Paket", to: "/paket" },
  { label: "Booking", to: "/booking" },
  { label: "Tentang", to: "/tentang" },
  { label: "Kontak", to: "/kontak" },
];

export function Wordmark() {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="Mutu Studio — beranda">
      <img src="/logo-mark.png" alt="" width={36} height={33} className="size-9 object-contain" />
      <span className="text-[15px] font-extrabold tracking-[-0.02em] text-ink">
        Mutu <span className="text-accent">Studio</span>
      </span>
    </Link>
  );
}

export function SiteHeader({ phone }: { phone: string }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-background/92 backdrop-blur">
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Wordmark />

        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  "whitespace-nowrap rounded-full px-3 py-2 text-[13.5px] font-semibold transition-colors",
                  isActive ? "bg-surface-muted text-ink" : "text-ink-soft hover:text-ink",
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={`https://wa.me/${phone.replace(/\D/g, "").replace(/^0/, "62")}`}
            target="_blank"
            rel="noreferrer"
            className="hidden min-h-10 items-center rounded-full border border-line bg-surface px-4 text-[13px] font-bold text-ink hover:border-primary/40 hover:text-primary sm:inline-flex"
          >
            WhatsApp
          </a>
          <Link
            to="/booking"
            className="inline-flex min-h-10 items-center rounded-full bg-brand-gradient px-4 text-[13px] font-bold text-on-primary shadow-[0_6px_18px_rgba(0,72,152,0.18)]"
          >
            Booking
          </Link>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label="Buka menu"
            onClick={() => setOpen((v) => !v)}
            className="grid size-10 place-items-center rounded-full border border-line bg-surface text-ink lg:hidden"
          >
            <span aria-hidden="true">{open ? "✕" : "☰"}</span>
          </button>
        </div>
      </div>

      {open && (
        <nav id="menu-mobile" aria-label="Navigasi seluler" className="border-t border-line bg-surface lg:hidden">
          <ul className="wrap grid gap-1 py-3">
            {NAV.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="flex min-h-11 items-center rounded-lg px-2 text-[14px] font-semibold text-ink-soft hover:bg-surface-muted hover:text-ink"
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter({
  studio,
}: {
  studio: { name: string; city: string; phone: string; address: string };
}) {
  return (
    <footer className="mt-16 bg-surface">
      <div className="rule-gradient" />
      <div className="wrap grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <Wordmark />
          <p className="mt-3 max-w-[38ch] text-[13.5px] leading-relaxed text-ink-soft">
            {studio.name} — studio foto di {studio.city}. Prewedding, wisuda, keluarga, dan foto
            produk dengan proses booking yang jelas.
          </p>
        </div>

        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink-soft">Halaman</p>
          <ul className="mt-3 space-y-2 text-[13.5px]">
            {NAV.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="text-ink-soft hover:text-ink">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink-soft">Studio</p>
          <ul className="mt-3 space-y-2 text-[13.5px] text-ink-soft">
            <li>{studio.address}</li>
            <li>
              <a className="hover:text-ink" href={`tel:${studio.phone}`}>
                {studio.phone}
              </a>
            </li>
            <li>Senin–Sabtu 10.00–20.00</li>
            <li>Minggu tutup</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="wrap flex flex-wrap items-center justify-between gap-2 py-4 text-[12px] text-ink-soft">
          <p>
            © {new Date().getFullYear()} {studio.name}. Semua hak cipta dilindungi.
          </p>
          <Link to="/masuk" className="hover:text-ink">
            Masuk admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
