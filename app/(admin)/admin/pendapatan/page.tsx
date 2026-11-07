import type { Metadata } from "next";
import { ButtonApp } from "@/components/atoms/button-app";
import { revenueReport } from "@/lib/queries/admin";
import { rupiah } from "@/lib/types";

export const metadata: Metadata = { title: "Pendapatan — Studioin Admin" };
export const dynamic = "force-dynamic";

const MONTH_LABEL = new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" });
const METHOD_LABEL: Record<string, string> = {
  transfer: "Transfer bank",
  qris: "QRIS",
  tunai: "Tunai",
  edc: "Kartu / EDC",
};

export default async function AdminRevenuePage() {
  const report = await revenueReport();
  const top = Math.max(1, ...report.studios.map((s) => s.amount));
  const activeMonths = report.months.filter((month) => month.amount > 0).slice().reverse();

  return (
    <div className="max-w-[900px]">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink">Pendapatan</h1>
          <p className="mt-1 text-[14px] text-ink-soft">
            {report.count} transaksi · total {rupiah(report.total)}
          </p>
        </div>
        <ButtonApp href="/api/admin/export" variant="secondary" size="sm">
          Unduh CSV
        </ButtonApp>
      </div>

      <section className="mt-6" aria-labelledby="bulan-title">
        <h2 id="bulan-title" className="text-[16px] font-bold tracking-[-0.01em] text-ink">
          Per bulan
        </h2>
        {activeMonths.length === 0 ? (
          <p className="mt-3 rounded-lg border border-dashed border-line bg-surface/60 p-5 text-[13.5px] text-ink-soft">
            Belum ada transaksi tercatat.
          </p>
        ) : (
          <table className="mt-3 w-full border-collapse text-[13.5px]">
            <thead>
              <tr className="text-left text-[11.5px] uppercase tracking-[0.06em] text-ink-soft">
                <th className="border-b border-line py-2">Bulan</th>
                <th className="border-b border-line py-2 text-right">Diterima</th>
              </tr>
            </thead>
            <tbody>
              {activeMonths.map((month) => (
                <tr key={month.month}>
                  <td className="border-b border-line/60 py-2 text-ink">
                    {MONTH_LABEL.format(new Date(`${month.month}-01T00:00:00`))}
                  </td>
                  <td className="border-b border-line/60 py-2 text-right font-semibold text-ink">
                    {rupiah(month.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="mt-8" aria-labelledby="studio-title">
        <h2 id="studio-title" className="text-[16px] font-bold tracking-[-0.01em] text-ink">
          Per studio
        </h2>
        {report.studios.length === 0 ? (
          <p className="mt-3 text-[13.5px] text-ink-soft">—</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {report.studios.map((studio) => (
              <li key={studio.name} className="rounded-lg border border-line bg-surface p-3">
                <div className="flex items-center justify-between gap-3 text-[13px]">
                  <span className="font-semibold text-ink">{studio.name}</span>
                  <span className="font-bold text-ink">{rupiah(studio.amount)}</span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${Math.round((studio.amount / top) * 100)}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-8" aria-labelledby="metode-title">
        <h2 id="metode-title" className="text-[16px] font-bold tracking-[-0.01em] text-ink">
          Per metode pembayaran
        </h2>
        {report.methods.length === 0 ? (
          <p className="mt-3 text-[13.5px] text-ink-soft">—</p>
        ) : (
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {report.methods.map((method) => (
              <li
                key={method.method}
                className="flex items-center justify-between rounded-lg border border-line bg-surface p-3 text-[13px]"
              >
                <span className="text-ink-soft">{METHOD_LABEL[method.method] ?? method.method}</span>
                <span className="font-bold text-ink">{rupiah(method.amount)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
