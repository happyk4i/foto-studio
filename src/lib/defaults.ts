export type StudioSettings = {
  name: string;
  tagline: string;
  city: string;
  address: string;
  phone: string;
  instagram: string;
  hours: { day: string; open: string; close: string; closed?: boolean }[];
  /** URL Web App Apps Script untuk rekap pendapatan ke Google Spreadsheet. */
  sheet_webhook: string;
};

/** Dipakai saat DB belum terisi; admin bisa mengubah semuanya di /admin/pengaturan. */
export const STUDIO_FALLBACK: StudioSettings = {
  name: "Mutu Studio",
  tagline: "Studio foto untuk momen yang ingin diingat",
  city: "Metro, Lampung",
  address: "Jl. Contoh No. 00, Metro, Lampung",
  phone: "087715569281",
  instagram: "@mutustudio",
  hours: [
    { day: "Senin", open: "10.00", close: "20.00" },
    { day: "Selasa", open: "10.00", close: "20.00" },
    { day: "Rabu", open: "10.00", close: "20.00" },
    { day: "Kamis", open: "10.00", close: "20.00" },
    { day: "Jumat", open: "10.00", close: "20.00" },
    { day: "Sabtu", open: "10.00", close: "20.00" },
    { day: "Minggu", open: "-", close: "-", closed: true },
  ],
  sheet_webhook: "",
};
