import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <section className="section">
      <div className="wrap max-w-[52ch] text-center">
        <p className="text-[12px] font-bold uppercase tracking-[0.1em] text-primary">404</p>
        <h1 className="mt-2 font-serif text-[clamp(1.8rem,3.4vw,2.6rem)] font-normal text-ink">
          Halaman tidak ditemukan
        </h1>
        <p className="mt-2 text-[14px] text-ink-soft">
          Mungkin tautannya salah atau halaman sudah dipindahkan.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-[14px] font-bold text-on-primary"
        >
          Kembali ke beranda
        </Link>
      </div>
    </section>
  );
}
