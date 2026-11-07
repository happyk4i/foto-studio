import { Wordmark } from "@/components/atoms/wordmark";

const FOOTER_LINKS = [
  { title: "Produk", items: ["Cari Studio", "Paket & Harga", "Cara Kerja", "Jadi Partner"] },
  {
    title: "Bantuan",
    items: ["Pusat Bantuan", "Status Booking", "Kebijakan Refund", "Hubungi Kami"],
  },
  { title: "Tentang", items: ["Tentang Studioin", "Blog", "Karier", "Kontak Media"] },
  {
    title: "Kebijakan Privasi",
    items: ["Perlindungan Data", "Syarat & Ketentuan", "Kebijakan Cookie"],
  },
];

export function SiteFooter() {
  return (
    <footer className="bg-ink text-on-primary/70">
      <div className="wrap py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.35fr_repeat(4,1fr)] lg:gap-8">
          <div className="max-w-[34ch]">
            <Wordmark onDark />
            <p className="mt-4 text-[13.5px] leading-relaxed">
              Platform booking studio foto untuk prewedding, wisuda, keluarga, produk, dan momen
              penting lainnya. Harga jelas, jadwal nyata, studio terverifikasi.
            </p>
            <ul className="mt-5 flex gap-2">
              {["Instagram", "TikTok", "Pinterest"].map((s) => (
                <li key={s}>
                  <a
                    href="#sosial"
                    className="inline-flex min-h-9 items-center rounded-full border border-on-primary/20 px-3 text-[12px] font-semibold text-on-primary/80 transition-colors hover:border-on-primary/40 hover:text-on-primary"
                  >
                    {s}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {FOOTER_LINKS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h3 className="text-[12px] font-bold uppercase tracking-[0.06em] text-on-primary">
                {col.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {col.items.map((item) => (
                  <li key={item}>
                    <a href="#tautan" className="text-[13.5px] transition-colors hover:text-on-primary">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-on-primary/15 pt-6 text-[12.5px] sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Studioin. Semua hak dilindungi.</p>
          <p>Dibuat di Indonesia · Jakarta, Bandung, Yogyakarta</p>
        </div>
      </div>
    </footer>
  );
}
