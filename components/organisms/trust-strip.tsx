const STATS = [
  { value: "240+", label: "studio terverifikasi" },
  { value: "18", label: "kota di Indonesia" },
  { value: "4,9/5", label: "rata-rata ulasan pelanggan" },
];

export function TrustStrip() {
  return (
    <section className="border-y border-line bg-surface/70" aria-label="Bukti kepercayaan">
      <div className="wrap flex flex-col items-center gap-6 py-7 md:flex-row md:justify-between">
        <p className="max-w-[44ch] text-center text-[13.5px] leading-relaxed text-ink-soft md:text-left">
          Dipilih untuk momen penting oleh fotografer, pasangan, keluarga, dan kreator.
        </p>
        <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
          {STATS.map((s) => (
            <li key={s.label} className="text-center">
              <span className="block font-serif text-[24px] leading-none text-ink">{s.value}</span>
              <span className="mt-1 block text-[11.5px] font-semibold uppercase tracking-[0.06em] text-ink-soft">
                {s.label}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
