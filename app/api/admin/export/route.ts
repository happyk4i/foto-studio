import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/queries/admin";
import { revenueReport } from "@/lib/queries/admin";

function escape(value: string) {
  return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

/** Export laporan pendapatan sebagai CSV (dibuka di Excel/Sheets). */
export async function GET() {
  const admin = await getAdminContext();
  if (!admin) return NextResponse.json({ error: "Akses khusus admin." }, { status: 403 });

  const report = await revenueReport();
  const lines: string[] = ["kategori,nilai,nominal"];

  for (const month of report.months) lines.push(`bulan,${month.month},${month.amount}`);
  for (const studio of report.studios) lines.push(`studio,${escape(studio.name)},${studio.amount}`);
  for (const method of report.methods) lines.push(`metode,${method.method},${method.amount}`);
  lines.push(`total,transaksi,${report.total}`);

  return new NextResponse(`\uFEFF${lines.join("\n")}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="pendapatan-studioin-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
