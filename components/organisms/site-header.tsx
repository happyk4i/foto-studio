"use client";

import { useEffect, useState } from "react";
import { ButtonApp } from "@/components/atoms/button-app";
import { Wordmark } from "@/components/atoms/wordmark";

const LINKS = [
  { label: "Cari Studio", href: "/studio" },
  { label: "Cara Kerja", href: "/#cara-kerja" },
  { label: "Paket", href: "/#paket" },
  { label: "Testimoni", href: "/#testimoni" },
  { label: "FAQ", href: "/#faq" },
];

export function SiteHeader({ isAuthed = false }: { isAuthed?: boolean }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header id="atas" className="sticky top-0 z-50">
      <div className="bg-ink text-on-primary">
        <div className="wrap flex h-10 items-center justify-center gap-3 text-center text-[12px] sm:text-[13px]">
          <p className="opacity-85">
            Booking studio foto jadi lebih gampang — temukan tempat yang cocok hari ini.
          </p>
          <a
            href="/studio"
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
            {isAuthed ? (
              <ButtonApp href="/akun" variant="ghost" size="sm">
                Akun saya
              </ButtonApp>
            ) : (
              <ButtonApp href="/masuk" variant="ghost" size="sm">
                Masuk
              </ButtonApp>
            )}
            <ButtonApp href="/studio" size="md">
              Cari Studio
            </ButtonApp>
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
                <ButtonApp href={isAuthed ? "/akun" : "/masuk"} variant="secondary" block>
                  {isAuthed ? "Akun saya" : "Masuk"}
                </ButtonApp>
                <ButtonApp href="/studio" block onClick={() => setOpen(false)}>
                  Cari Studio
                </ButtonApp>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
