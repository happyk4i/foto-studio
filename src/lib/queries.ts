import { supabase } from "@/lib/supabase";
import type {
  Addon,
  Booking,
  BookingStatus,
  BookingStatusResult,
  ClientGallery,
  DiscountCode,
  GalleryItem,
  GallerySession,
  Package,
  Payment,
  Service,
} from "@/lib/types";

const fail = (error: unknown): never => {
  throw error instanceof Error ? error : new Error(String(error));
};

/* ── Katalog publik ───────────────────────────────────────────────────────── */

export async function getServices(): Promise<Service[]> {
  const { data, error } = await supabase.from("services").select("*").order("sort_order");
  if (error) fail(error);
  return data ?? [];
}

export async function getPackages(): Promise<Package[]> {
  const { data, error } = await supabase
    .from("packages")
    .select("*")
    .order("service_slug")
    .order("sort_order");
  if (error) fail(error);
  return (data ?? []).map((row) => ({ ...row, includes: row.includes ?? [] })) as Package[];
}

export async function getAddons(): Promise<Addon[]> {
  const { data, error } = await supabase.from("addons").select("*").order("sort_order");
  if (error) fail(error);
  return data ?? [];
}

export async function getGallery(): Promise<GalleryItem[]> {
  const { data, error } = await supabase.from("gallery").select("*").order("sort_order");
  if (error) fail(error);
  return data ?? [];
}

/* ── Ketersediaan slot ────────────────────────────────────────────────────── */

export type BusySlot = { start_at: string; end_at: string; kind: "booking" | "blackout"; label?: string };

export async function getBusySlots(fromISO: string, toISO: string): Promise<BusySlot[]> {
  const [bookings, blackouts] = await Promise.all([
    supabase.rpc("busy_slots", { p_from: fromISO, p_to: toISO }),
    supabase
      .from("blackouts")
      .select("start_at,end_at,reason")
      .gte("start_at", fromISO)
      .lte("start_at", toISO),
  ]);

  if (bookings.error) fail(bookings.error);
  if (blackouts.error) fail(blackouts.error);

  return [
    ...((bookings.data ?? []) as { start_at: string; end_at: string }[]).map((row) => ({
      start_at: row.start_at,
      end_at: row.end_at,
      kind: "booking" as const,
    })),
    ...(blackouts.data ?? []).map((row) => ({
      start_at: row.start_at as string,
      end_at: row.end_at as string,
      kind: "blackout" as const,
      label: (row.reason as string) ?? "Tutup",
    })),
  ];
}

/* ── Booking ──────────────────────────────────────────────────────────────── */

export type CreateBookingInput = {
  customerName: string;
  customerPhone: string;
  serviceSlug: string;
  packageId: string;
  items: { name: string; price: number; qty: number }[];
  startAt: string;
  endAt: string;
  totalPrice: number;
  discountCode?: string | null;
  notes?: string;
};

const newCode = () =>
  `MS-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${Math.random()
    .toString(36)
    .slice(2, 7)
    .toUpperCase()}`;

// Kode dibuat di klien supaya insert tidak butuh RETURNING: anon tidak punya
// SELECT policy pada bookings, dan INSERT ... RETURNING mensyaratkannya.
export async function createBooking(input: CreateBookingInput) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const code = newCode();
    const { error } = await supabase.from("bookings").insert({
      code,
      customer_name: input.customerName.trim(),
      customer_phone: input.customerPhone.trim(),
      service_slug: input.serviceSlug,
      package_id: input.packageId,
      items: input.items,
      start_at: input.startAt,
      end_at: input.endAt,
      subtotal: input.totalPrice,
      discount_code: input.discountCode?.trim().toUpperCase() || null,
      notes: input.notes?.trim() || null,
    });

    if (!error) return { code };
    // 23P01 = slot sudah terisi orang lain (constraint bookings_no_overlap).
    if (error.code === "23P01") {
      throw new Error("SLOT_TERISI: Slot itu baru saja terisi. Silakan pilih jam lain.");
    }
    if (error.code !== "23505") fail(error); // 23505 = kode kebetulan sama, ulangi
  }
  throw new Error("Gagal membuat kode booking");
}

export async function getBookingStatus(code: string): Promise<BookingStatusResult | null> {
  const { data, error } = await supabase.rpc("booking_status", { p_code: code });
  if (error) fail(error);
  const rows = (data ?? []) as BookingStatusResult[];
  return rows[0] ?? null;
}

/* ── Admin ────────────────────────────────────────────────────────────────── */

export async function isAdmin(): Promise<boolean> {
  const { data, error } = await supabase.from("admin_users").select("user_id").limit(1);
  if (error) return false;
  return (data ?? []).length > 0;
}

export async function adminBookings(): Promise<Booking[]> {
  const { data, error } = await supabase
    .from("bookings")
    .select("*")
    .order("start_at", { ascending: false });
  if (error) fail(error);
  return (data ?? []) as Booking[];
}

export async function adminPayments(): Promise<Payment[]> {
  const { data, error } = await supabase
    .from("payments")
    .select("*")
    .order("paid_at", { ascending: false });
  if (error) fail(error);
  return (data ?? []) as Payment[];
}

export async function setBookingStatus(id: string, status: BookingStatus) {
  const { error } = await supabase.from("bookings").update({ status }).eq("id", id);
  if (error) fail(error);
}

export async function addPayment(input: {
  bookingId: string;
  amount: number;
  method: Payment["method"];
  paidAt: string;
  note?: string;
}) {
  const { error } = await supabase.from("payments").insert({
    booking_id: input.bookingId,
    amount: input.amount,
    method: input.method,
    paid_at: input.paidAt,
    note: input.note?.trim() || null,
  });
  if (error) fail(error);
}

// Transaksi tidak dihapus (audit). Yang gagal ditandai, tidak dihitung pendapatan.
export async function markPaymentFailed(id: string, reason: string) {
  const { error } = await supabase
    .from("payments")
    .update({ status: "failed", failed_reason: reason.trim() || "Gagal", voided_at: new Date().toISOString() })
    .eq("id", id);
  if (error) fail(error);
}

/* ── Kode diskon ──────────────────────────────────────────────────────────── */

/** Validasi kode dari sisi klien (tanpa membocorkan daftar kode). */
export async function checkDiscount(code: string, subtotal: number) {
  const { data, error } = await supabase.rpc("discount_check", {
    p_code: code.trim(),
    p_subtotal: Math.round(subtotal),
  });
  if (error) throw new Error(error.message);

  const rows = (data ?? []) as { kind: "percent" | "amount"; value: number; amount: number }[];
  if (!rows[0]) throw new Error("Kode diskon tidak berlaku.");
  return { code: code.trim().toUpperCase(), ...rows[0] };
}

export async function adminDiscountCodes(): Promise<DiscountCode[]> {
  const { data, error } = await supabase
    .from("discount_codes")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) fail(error);
  return (data ?? []) as DiscountCode[];
}

export async function createDiscountCode(input: {
  code: string;
  kind: "percent" | "amount";
  value: number;
  minSpend?: number;
  maxUses?: number | null;
  expiresOn?: string | null;
}) {
  const { error } = await supabase.from("discount_codes").insert({
    code: input.code.trim().toUpperCase(),
    kind: input.kind,
    value: Math.round(input.value),
    min_spend: Math.round(input.minSpend ?? 0),
    max_uses: input.maxUses ?? null,
    expires_on: input.expiresOn || null,
  });
  if (error) fail(error);
}

export async function setDiscountCodeActive(code: string, isActive: boolean) {
  const { error } = await supabase
    .from("discount_codes")
    .update({ is_active: isActive })
    .eq("code", code);
  if (error) fail(error);
}

export async function deleteDiscountCode(code: string) {
  const { error } = await supabase.from("discount_codes").delete().eq("code", code);
  if (error) fail(error);
}

export async function savePackage(input: Partial<Package> & { id?: string }) {
  const payload = {
    service_slug: input.service_slug,
    name: input.name,
    duration_minutes: input.duration_minutes,
    price: input.price,
    includes: input.includes ?? [],
    is_active: input.is_active ?? true,
    sort_order: input.sort_order ?? 0,
  };

  const query = input.id
    ? supabase.from("packages").update(payload).eq("id", input.id)
    : supabase.from("packages").insert(payload);
  const { error } = await query;
  if (error) fail(error);
}

export async function deletePackage(id: string) {
  const { error } = await supabase.from("packages").delete().eq("id", id);
  if (error) fail(error);
}

export async function saveAddon(input: Partial<Addon> & { id?: string }) {
  const payload = {
    name: input.name,
    price: input.price,
    unit: input.unit ?? "pcs",
    is_active: input.is_active ?? true,
    sort_order: input.sort_order ?? 0,
  };
  const query = input.id
    ? supabase.from("addons").update(payload).eq("id", input.id)
    : supabase.from("addons").insert(payload);
  const { error } = await query;
  if (error) fail(error);
}

export async function deleteAddon(id: string) {
  const { error } = await supabase.from("addons").delete().eq("id", id);
  if (error) fail(error);
}

export async function addGalleryItem(input: { url: string; category: string; alt?: string }) {
  const { error } = await supabase.from("gallery").insert({
    url: input.url,
    category: input.category,
    alt: input.alt?.trim() || null,
    sort_order: Date.now() % 100000,
  });
  if (error) fail(error);
}

// Hanya menghapus baris galeri. File di Cloudinary dibiarkan (hapus manual di dashboard
// Cloudinary) karena penghapusan lewat API butuh signature server.
export async function deleteGalleryItem(id: string) {
  const { error } = await supabase.from("gallery").delete().eq("id", id);
  if (error) fail(error);
}

export async function saveSheetWebhook(url: string) {
  const { error } = await supabase
    .from("settings")
    .update({ sheet_webhook: url.trim(), updated_at: new Date().toISOString() })
    .eq("id", 1);
  if (error) fail(error);
}

export async function saveSettings(input: {
  name: string;
  tagline: string;
  city: string;
  address: string;
  phone: string;
  instagram: string;
}) {
  const { error } = await supabase.from("settings").update({ ...input, updated_at: new Date().toISOString() }).eq("id", 1);
  if (error) fail(error);
}

export async function addBlackout(input: { startAt: string; endAt: string; reason?: string }) {
  const { error } = await supabase.from("blackouts").insert({
    start_at: input.startAt,
    end_at: input.endAt,
    reason: input.reason?.trim() || null,
  });
  if (error) fail(error);
}

export async function deleteBlackout(id: string) {
  const { error } = await supabase.from("blackouts").delete().eq("id", id);
  if (error) fail(error);
}

export async function listBlackouts() {
  const { data, error } = await supabase.from("blackouts").select("*").order("start_at");
  if (error) fail(error);
  return data ?? [];
}

/* ── Galeri seleksi klien ─────────────────────────────────────────────────── */

export async function adminGalleries(): Promise<ClientGallery[]> {
  const { data, error } = await supabase
    .from("client_galleries")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) fail(error);
  return (data ?? []) as ClientGallery[];
}

export async function galleryPicks(galleryId: string) {
  const { data, error } = await supabase
    .from("client_selections")
    .select("id,file_id,file_name,note,created_at,downloaded_at")
    .eq("gallery_id", galleryId)
    .order("created_at");
  if (error) fail(error);
  return data ?? [];
}

export async function saveGallery(input: {
  id?: string | null;
  title: string;
  driveUrl: string;
  folderId: string;
  pin?: string;
  downloadLimit: number;
  expiresOn?: string | null;
  isOpen: boolean;
  bookingCode?: string;
}) {
  const { data, error } = await supabase.rpc("admin_gallery_save", {
    p_id: input.id ?? null,
    p_title: input.title,
    p_drive_url: input.driveUrl,
    p_drive_folder_id: input.folderId,
    p_pin: input.pin ?? null,
    p_download_limit: input.downloadLimit,
    p_expires_on: input.expiresOn || null,
    p_is_open: input.isOpen,
    p_booking_code: input.bookingCode || null,
  });
  if (error) fail(error);
  return data as string;
}

/** Admin: lepaskan status unduh supaya klien bisa memilih lagi (mis. salah klik / tautan bermasalah). */
export async function resetGalleryDownloads(galleryId: string): Promise<number> {
  const { data, error } = await supabase.rpc("admin_gallery_reset_downloads", { p_gallery_id: galleryId });
  if (error) fail(error);
  return data as number;
}

export async function deleteGallery(id: string) {
  const { error } = await supabase.from("client_galleries").delete().eq("id", id);
  if (error) fail(error);
}

export async function openGallery(code: string, pin: string): Promise<GallerySession | null> {
  const { data, error } = await supabase.rpc("gallery_open", { p_code: code, p_pin: pin });
  if (error) fail(error);
  const rows = (data ?? []) as GallerySession[];
  return rows[0] ?? null;
}

export async function pickPhoto(
  code: string,
  pin: string,
  fileId: string,
  fileName: string,
  note?: string,
): Promise<number> {
  const { data, error } = await supabase.rpc("gallery_pick", {
    p_code: code,
    p_pin: pin,
    p_file_id: fileId,
    p_file_name: fileName,
    p_note: note ?? null,
  });
  if (error) fail(error);
  return data as number;
}

export async function downloadPhoto(code: string, pin: string, fileId: string): Promise<number> {
  const { data, error } = await supabase.rpc("gallery_download", {
    p_code: code,
    p_pin: pin,
    p_file_id: fileId,
  });
  if (error) fail(error);
  return data as number;
}

export async function unpickPhoto(code: string, pin: string, fileId: string): Promise<number> {
  const { data, error } = await supabase.rpc("gallery_unpick", {
    p_code: code,
    p_pin: pin,
    p_file_id: fileId,
  });
  if (error) fail(error);
  return data as number;
}
