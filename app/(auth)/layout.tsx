import { Wordmark } from "@/components/atoms/wordmark";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-dvh bg-background">
      <div className="wrap flex min-h-dvh flex-col items-center justify-center py-12">
        <Wordmark />
        <div className="mt-8 w-full max-w-[420px] rounded-xl border border-line bg-surface p-6 shadow-[var(--shadow-float)] sm:p-8">
          {children}
        </div>
        <a href="/" className="mt-6 text-[13px] font-semibold text-ink-soft hover:text-ink">
          ← Kembali ke beranda
        </a>
      </div>
    </main>
  );
}
