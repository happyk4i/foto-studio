import type { Metadata } from "next";
import { AdminPaymentList } from "@/components/molecules/admin-payment-list";
import { listAdminPayments } from "@/lib/queries/admin";
import { rupiah } from "@/lib/types";

export const metadata: Metadata = { title: "Transaksi — Studioin Admin" };
export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage() {
  const payments = await listAdminPayments();
  const total = payments.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="max-w-[900px]">
      <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink">Transaksi</h1>
      <p className="mt-1 text-[14px] text-ink-soft">
        Pencatatan uang masuk. {payments.length} transaksi terakhir · total {rupiah(total)}. Untuk
        transaksi uji, hapus lewat tombol Hapus.
      </p>

      <div className="mt-6">
        <AdminPaymentList payments={payments} />
      </div>
    </div>
  );
}
