import { createClient } from "@/lib/supabase/server";
import type { BookingStatus } from "@/lib/types";

export type BookingRow = {
  id: string;
  code: string;
  start_at: string;
  end_at: string;
  status: BookingStatus;
  total_price: number;
  studio: { name: string; city: string; slug: string; cover_url: string | null } | null;
  package: { name: string; duration_minutes: number } | null;
  review: { rating: number; body: string | null } | null;
};

export async function listMyBookings(): Promise<BookingRow[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("bookings")
    .select(
      "id,code,start_at,end_at,status,total_price,studios(name,city,slug,cover_url),packages(name,duration_minutes),reviews(rating,body)",
    )
    .eq("user_id", user.id) // policy partner ikut izinkan baca booking studio sendiri
    .order("start_at", { ascending: false });

  if (error) throw error;

  return ((data ?? []) as unknown as {
    id: string;
    code: string;
    start_at: string;
    end_at: string;
    status: BookingStatus;
    total_price: number;
    studios: BookingRow["studio"];
    packages: BookingRow["package"];
    reviews: { rating: number; body: string | null } | { rating: number; body: string | null }[] | null;
  }[]).map((row) => ({
    id: row.id,
    code: row.code,
    start_at: row.start_at,
    end_at: row.end_at,
    status: row.status,
    total_price: row.total_price,
    studio: Array.isArray(row.studios) ? (row.studios[0] ?? null) : row.studios,
    package: Array.isArray(row.packages) ? (row.packages[0] ?? null) : row.packages,
    review: (Array.isArray(row.reviews) ? row.reviews[0] : row.reviews) ?? null,
  }));
}

export type CreateBookingInput = {
  studioId: string;
  packageId: string;
  startAt: string;
  endAt: string;
  totalPrice: number;
  notes?: string;
};

export async function createBooking(input: CreateBookingInput) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw Object.assign(new Error("unauthorized"), { code: "unauthorized" });

  const { data, error } = await supabase
    .from("bookings")
    .insert({
      user_id: user.id,
      studio_id: input.studioId,
      package_id: input.packageId,
      start_at: input.startAt,
      end_at: input.endAt,
      total_price: input.totalPrice,
      notes: input.notes ?? null,
    })
    .select("id,code")
    .single();

  if (error) throw error;
  return data as { id: string; code: string };
}
