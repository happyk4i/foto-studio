import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BadgeApp } from "@/components/atoms/badge-app";
import { PrintInvoiceButton } from "@/components/molecules/print-invoice-button";
import { getAdminInvoice } from "@/lib/queries/admin";
import { rupiah } from "@/lib/types";

export const metadata: Metadata = { title: "Invoice — Studioin Admin" };
export const dynamic = "force-dynamic";

const dateFmt = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" });
const timeFmt = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" });

const METHOD_LABEL: Record<string, string> = {
  transfer: "Transfer bank",
  qris: "QRIS",
  tunai: "Tunai",
  edc: "Kartu / EDC",
};

const PAY_LABEL = { unpaid: "Belum dibayar", partial: "Dibayar sebagian", paid: "Lunas" } as const;
const PAY_INTENT = { unpaid: "danger", partial: "warning", paid: "success" } as const;

export default async function InvoicePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const invoice = await getAdminInvoice(decodeURIComponent(code));
  if (!invoice) notFound();

  return (
    <div className="max-w-[760px]">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <a href="/admin/booking" className="text-[13px] font-semibold text-primary">
          ← Kembali ke booking
        </a>
        <PrintInvoiceButton />
      </div>

      <article className="mt-4 rounded-xl border border-line bg-surface p-7 print:border-0 print:p-0">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">Invoice</p>
            <p className="mt-1 text-[20px] font-extrabold tracking-[-0.02em] text-ink">
              INV-{invoice.code.replace(/^BK-/, "")}
            </p>
            <p className="text-[12.5px] text-ink-soft">
              Dibuat {dateFmt.format(new Date(invoice.created_at))}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[14px] font-extrabold text-primary">Studioin</p>
            <p className="text-[12.5px] text-ink-soft">{invoice.studio?.name ?? "Studio"}</p>
            <p className="text-[12.5px] text-ink-soft">
              {invoice.studio?.address ?? invoice.studio?.city ?? ""}
            </p>
          </div>
        </header>

        <section className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink-soft">Ditagihkan kepada</p>
            <p className="mt-1 text-[14px] font-bold text-ink">{invoice.customer?.name ?? "Customer"}</p>
            {invoice.customer?.phone && (
              <p className="text-[12.5px] text-ink-soft">{invoice.customer.phone}</p>
            )}
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink-soft">Jadwal sesi</p>
            <p className="mt-1 text-[13.5px] font-semibold text-ink">
              {dateFmt.format(new Date(invoice.start_at))}
            </p>
            <p className="text-[12.5px] text-ink-soft">
              {timeFmt.format(new Date(invoice.start_at))} – {timeFmt.format(new Date(invoice.end_at))} WIB
            </p>
          </div>
        </section>

        <table className="mt-6 w-full border-collapse text-[13.5px]">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-[0.06em] text-ink-soft">
              <th className="border-b border-line py-2">Item</th>
              <th className="border-b border-line py-2 text-right">Jumlah</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border-b border-line/60 py-3 text-ink">
                {invoice.packageName ?? "Paket sesi foto"}
                <span className="block text-[12px] text-ink-soft">Kode {invoice.code}</span>
              </td>
              <td className="border-b border-line/60 py-3 text-right font-semibold text-ink">
                {rupiah(invoice.total_price)}
              </td>
            </tr>
            <tr>
              <td className="py-3 text-ink-soft">Sudah dibayar</td>
              <td className="py-3 text-right text-ink">− {rupiah(invoice.paid)}</td>
            </tr>
            <tr>
              <td className="border-t border-line py-3 text-[15px] font-extrabold text-ink">
                Sisa tagihan
              </td>
              <td className="border-t border-line py-3 text-right text-[15px] font-extrabold text-ink">
                {rupiah(invoice.due)}
              </td>
            </tr>
          </tbody>
        </table>

        <div className="mt-4">
          <BadgeApp intent={PAY_INTENT[invoice.payment_status]} size="sm">
            {PAY_LABEL[invoice.payment_status]}
          </BadgeApp>
        </div>

        <section className="mt-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink-soft">
            Riwayat pembayaran
          </p>
          {invoice.payments.length === 0 ? (
            <p className="mt-2 text-[13px] text-ink-soft">Belum ada pembayaran tercatat.</p>
          ) : (
            <ul className="mt-2 space-y-1.5">
              {invoice.payments.map((payment) => (
                <li key={payment.id} className="flex flex-wrap justify-between gap-2 text-[13px]">
                  <span className="text-ink-soft">
                    {dateFmt.format(new Date(payment.paid_at))} · {METHOD_LABEL[payment.method] ?? payment.method}
                    {payment.note ? ` · ${payment.note}` : ""}
                  </span>
                  <span className="font-semibold text-ink">{rupiah(payment.amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <footer className="mt-7 border-t border-line pt-4 text-[11.5px] text-ink-soft">
          Invoice dibuat otomatis oleh Studioin. Pembayaran sah bila tercatat di panel admin dengan
          nomor transaksi di atas.
        </footer>
      </article>
    </div>
  );
}
