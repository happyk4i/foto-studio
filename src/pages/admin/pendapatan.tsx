import { Button } from "@/components/ui/button";
import { summarize, useBookings, usePayments } from "@/hooks/use-admin";
import { METHOD_LABEL } from "@/lib/types";
import { rupiah } from "@/lib/utils";

const monthName = (key: string) =>
  new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" }).format(new Date(`${key}-01T00:00:00`));

export function AdminPendapatan() {
  const { data: bookings = [] } = useBookings();
  const { data: payments = [] } = usePayments();
  const stats = summarize(bookings, payments);

  function downloadCsv() {
    const rows = [
      "kategori,nilai,nominal",
      ...stats.months.map((m) => `bulan,${m.key},${m.amount}`),
      ...stats.services.map(([slug, amount]) => `layanan,${slug},${amount}`),
      ...stats.methods.map(([method, amount]) => `metode,${method},${amount}`),
      `ringkasan,diterima,${stats.received}`,
      `ringkasan,belum_dibayar,${stats.outstanding}`,
    ];
    const blob = new Blob([`\uFEFF${rows.join("\n")}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `pendapatan-mutu-studio-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="max-w-[900px]">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink">Pendapatan</h1>
          <p className="mt-1 text-[14px] text-ink-soft">
            {payments.filter((item) => item.status === "valid").length} transaksi sah · diterima{" "}
            {rupiah(stats.received)} · belum dibayar {rupiah(stats.outstanding)}
            {stats.failed > 0 ? ` · ${rupiah(stats.failed)} gagal (tidak dihitung)` : ""}
          </p>
        </div>
        <Button size="sm" variant="secondary" onClick={downloadCsv}>
          Unduh CSV
        </Button>
      </div>

      <section className="mt-6" aria-labelledby="bulan">
        <h2 id="bulan" className="text-[16px] font-bold text-ink">
          Per bulan
        </h2>
        <table className="mt-2 w-full border-collapse text-[13.5px]">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-[0.06em] text-ink-soft">
              <th className="border-b border-line py-2">Bulan</th>
              <th className="border-b border-line py-2 text-right">Diterima</th>
            </tr>
          </thead>
          <tbody>
            {stats.months
              .slice()
              .reverse()
              .map((month) => (
                <tr key={month.key}>
                  <td className="border-b border-line/60 py-2 text-ink">{monthName(month.key)}</td>
                  <td className="border-b border-line/60 py-2 text-right font-semibold text-ink">
                    {rupiah(month.amount)}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </section>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <section aria-labelledby="layanan">
          <h2 id="layanan" className="text-[16px] font-bold text-ink">
            Per layanan (nilai booking)
          </h2>
          {stats.services.length === 0 ? (
            <p className="mt-2 text-[13px] text-ink-soft">—</p>
          ) : (
            <ul className="mt-2 space-y-2">
              {stats.services.map(([slug, amount]) => (
                <li
                  key={slug}
                  className="flex items-center justify-between rounded-lg border border-line bg-surface p-3 text-[13px]"
                >
                  <span className="capitalize text-ink-soft">{slug}</span>
                  <span className="font-bold text-ink">{rupiah(amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="metode">
          <h2 id="metode" className="text-[16px] font-bold text-ink">
            Per metode bayar
          </h2>
          {stats.methods.length === 0 ? (
            <p className="mt-2 text-[13px] text-ink-soft">—</p>
          ) : (
            <ul className="mt-2 space-y-2">
              {stats.methods.map(([method, amount]) => (
                <li
                  key={method}
                  className="flex items-center justify-between rounded-lg border border-line bg-surface p-3 text-[13px]"
                >
                  <span className="text-ink-soft">{METHOD_LABEL[method as keyof typeof METHOD_LABEL] ?? method}</span>
                  <span className="font-bold text-ink">{rupiah(amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
