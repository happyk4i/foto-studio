export type Service = {
  slug: string;
  name: string;
  description: string | null;
  sort_order: number;
};

export type Package = {
  id: string;
  service_slug: string;
  name: string;
  duration_minutes: number;
  price: number;
  includes: string[];
  is_active: boolean;
  sort_order: number;
};

export type Addon = {
  id: string;
  name: string;
  price: number;
  unit: string;
  is_active: boolean;
  sort_order: number;
};

export type GalleryItem = {
  id: string;
  url: string;
  category: string;
  alt: string | null;
  sort_order: number;
};

export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";

export type BookingItem = { name: string; price: number; qty: number };

export type Booking = {
  id: string;
  code: string;
  customer_name: string;
  customer_phone: string;
  service_slug: string;
  package_id: string | null;
  items: BookingItem[];
  start_at: string;
  end_at: string;
  subtotal: number;
  /** Kode diskon yang dipakai (null = tanpa diskon). */
  discount_code: string | null;
  discount_kind: "percent" | "amount" | null;
  discount_value: number;
  discount_amount: number;
  discount_note: string | null;
  total_price: number;
  status: BookingStatus;
  notes: string | null;
  created_at: string;
};

export type Payment = {
  id: string;
  booking_id: string;
  amount: number;
  method: "transfer" | "qris" | "tunai" | "edc";
  paid_at: string;
  note: string | null;
  status: "valid" | "failed";
  failed_reason: string | null;
  voided_at: string | null;
};

export type DiscountCode = {
  code: string;
  kind: "percent" | "amount";
  value: number;
  min_spend: number;
  max_uses: number | null;
  expires_on: string | null;
  is_active: boolean;
  created_at: string;
};

export type ClientGallery = {
  id: string;
  code: string;
  title: string;
  drive_url: string;
  drive_folder_id: string;
  /** 0 = tanpa batas unduh. */
  download_limit: number;
  expires_on: string | null;
  is_open: boolean;
  booking_id: string | null;
  created_at: string;
};

export type GalleryPick = {
  file_id: string;
  file_name: string | null;
  note: string | null;
  /** Terisi = sudah diunduh; pilihan terkunci dan tidak bisa diganti. */
  downloaded_at: string | null;
};

export type GallerySession = {
  code: string;
  title: string;
  drive_folder_id: string;
  /** 0 = tanpa batas unduh. */
  download_limit: number;
  expires_on: string | null;
  is_open: boolean;
  picks: GalleryPick[];
};

export type BookingStatusResult = {
  code: string;
  customer_name: string;
  service_slug: string;
  items: BookingItem[];
  start_at: string;
  end_at: string;
  status: BookingStatus;
  subtotal: number;
  discount_amount: number;
  total_price: number;
  paid: number;
};

export const STATUS_LABEL: Record<BookingStatus, string> = {
  pending: "Menunggu konfirmasi",
  confirmed: "Terkonfirmasi",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};

export const STATUS_INTENT: Record<BookingStatus, "warning" | "success" | "soft" | "danger"> = {
  pending: "warning",
  confirmed: "success",
  completed: "soft",
  cancelled: "danger",
};

export const METHOD_LABEL: Record<Payment["method"], string> = {
  transfer: "Transfer bank",
  qris: "QRIS",
  tunai: "Tunai",
  edc: "Kartu / EDC",
};
