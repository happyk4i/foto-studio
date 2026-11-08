/** Kirim rekap pendapatan ke Google Spreadsheet lewat Web App Apps Script. */
import type { Booking, Payment } from "@/lib/types";

/** Tempel di Apps Script (Extensions → Apps Script), lalu Deploy → New deployment → Web app. */
export const APPS_SCRIPT = `function doPost(e) {
  var data = JSON.parse(e.postData.contents);
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('Transaksi') || ss.insertSheet('Transaksi');

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Waktu kirim','Tanggal','Kode','Klien','Layanan','Paket','Metode','Status','Nominal','Catatan']);
    sheet.getRange(1, 1, 1, 10).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }

  var rows = data.rows.map(function (r) { return [data.generated].concat(r); });
  if (rows.length) sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, 10).setValues(rows);

  var sum = ss.getSheetByName('Ringkasan') || ss.insertSheet('Ringkasan');
  sum.clear();
  sum.getRange(1, 1, 1, 2).setValues([['Ringkasan', 'Nilai']]).setFontWeight('bold');
  sum.getRange(2, 1, 2, 2).setValues([
    ['Diterima', data.summary.received],
    ['Belum dibayar', data.summary.outstanding]
  ]);
  sum.getRange(2, 2, 2, 1).setNumberFormat('"Rp"#,##0');
  sum.getRange(4, 1, 1, 2).setValues([['Bulan', 'Diterima']]).setFontWeight('bold');
  var bulan = data.summary.months.map(function (m) { return [m.key, m.amount]; });
  if (bulan.length) sum.getRange(5, 1, bulan.length, 2).setValues(bulan);

  return ContentService.createTextOutput(JSON.stringify({ ok: true, rows: rows.length }))
    .setMimeType(ContentService.MimeType.JSON);
}`;

/** Kolom: tanggal, kode, klien, layanan, paket, metode, status, nominal, catatan. */
export type SheetRow = [string, string, string, string, string, string, string, number, string];

const stamp = (iso: string) =>
  new Date(iso).toLocaleString("id-ID", { dateStyle: "short", timeStyle: "short" });

export function recapRows(bookings: Booking[], payments: Payment[]): SheetRow[] {
  const byId = new Map(bookings.map((booking) => [booking.id, booking]));
  return payments.map((payment) => {
    const booking = byId.get(payment.booking_id);
    return [
      stamp(payment.paid_at),
      booking?.code ?? "—",
      booking?.customer_name ?? "—",
      booking?.service_slug ?? "—",
      booking?.items.map((item) => item.name).join(", ") || "—",
      payment.method,
      payment.status === "valid" ? "sah" : "gagal",
      payment.amount,
      payment.note ?? "",
    ];
  });
}

export async function sendToSheet(
  webhook: string,
  payload: unknown,
): Promise<"ok" | "unconfirmed"> {
  const init: RequestInit = {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload),
  };

  try {
    const response = await fetch(webhook, init);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return "ok";
  } catch {
    // Apps Script tidak mengirim header CORS, jadi balasannya tidak bisa dibaca walau
    // permintaan berhasil. Kirim ulang dalam mode no-cors dan laporkan "terkirim".
    await fetch(webhook, { ...init, mode: "no-cors" });
    return "unconfirmed";
  }
}
