"use client";

import { useEffect, useState } from "react";

const LINKS = [
  { label: "Cari Studio", href: "#studio" },
  { label: "Cara Kerja", href: "#cara-kerja" },
  { label: "Paket", href: "#paket" },
  { label: "Testimoni", href: "#testimoni" },
  { label: "FAQ", href: "#faq" },
];

function Wordmark() {
  return (
    <a
      href="#atas"
      className="flex items-center gap-2.5 text-[19px] font-extrabold tracking-[-0.03em]"
    >
      <span className="grid size-8 place-items-center rounded-[10px] bg-primary text-on-primary">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M12 7.2 16 14.4H8L12 7.2Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      Studioin
    </a>
  );
}

export default function Nav() {
  const [open, setOpen] = useState(false);

  // Lock scroll while the mobile sheet is open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header id="atas" className="sticky top-0 z-50">
      {/* Announcement bar */}
      <div className="bg-ink text-on-primary">
        <div className="wrap flex h-10 items-center justify-center gap-3 text-center text-[12px] sm:text-[13px]">
          <p className="opacity-85">
            Booking studio foto jadi lebih gampang — temukan tempat yang cocok hari ini.
          </p>
          <a
            href="#studio"
            className="hidden shrink-0 items-center gap-1 font-semibold underline decoration-on-primary/40 underline-offset-4 transition-colors hover:decoration-on-primary sm:inline-flex"
          >
            Lihat studio
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>

      <div className="border-b border-line bg-background/90 backdrop-blur-md">
        <div className="wrap flex h-16 items-center justify-between lg:grid lg:grid-cols-3">
          <Wordmark />

          <nav aria-label="Navigasi utama" className="hidden justify-center gap-7 lg:flex">
            {LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="whitespace-nowrap text-[14px] font-semibold text-ink-soft transition-colors hover:text-ink"
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center justify-end gap-2 lg:flex">
            <a
              href="#masuk"
              className="grid h-10 place-items-center rounded-full px-4 text-[14px] font-semibold text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink"
            >
              Masuk
            </a>
            <a
              href="#studio"
              className="grid h-10 place-items-center rounded-full bg-primary px-5 text-[14px] font-bold text-on-primary shadow-[var(--shadow-float)] transition-colors duration-150 hover:bg-primary-hover"
            >
              Cari Studio
            </a>
          </div>

          <button
            type="button"
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            onClick={() => setOpen((v) => !v)}
            className="grid size-11 place-items-center rounded-full border border-line text-ink lg:hidden"
          >
            <span className="relative block h-3.5 w-5">
              <span
                className={`absolute left-0 h-[1.8px] w-5 bg-current transition-transform duration-200 ${open ? "top-1.5 rotate-45" : "top-0"}`}
              />
              <span
                className={`absolute left-0 top-1.5 h-[1.8px] w-5 bg-current transition-opacity duration-150 ${open ? "opacity-0" : "opacity-100"}`}
              />
              <span
                className={`absolute left-0 h-[1.8px] w-5 bg-current transition-transform duration-200 ${open ? "top-1.5 -rotate-45" : "top-3"}`}
              />
            </span>
          </button>
        </div>

        {open && (
          <div id="menu-mobile" className="border-t border-line bg-background lg:hidden">
            <nav aria-label="Navigasi mobile" className="wrap flex flex-col py-3">
              {LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="flex min-h-11 items-center justify-between border-b border-line/70 py-2 text-[15px] font-semibold text-ink last:border-0"
                >
                  {l.label}
                  <span aria-hidden="true" className="text-ink-soft">
                    →
                  </span>
                </a>
              ))}
              <div className="mt-3 flex flex-col gap-2 pb-2">
                <a
                  href="#masuk"
                  className="grid min-h-11 place-items-center rounded-full border border-line bg-surface text-[14px] font-semibold"
                >
                  Masuk
                </a>
                <a
                  href="#studio"
                  onClick={() => setOpen(false)}
                  className="grid min-h-11 place-items-center rounded-full bg-primary text-[14px] font-bold text-on-primary"
                >
                  Cari Studio
                </a>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
