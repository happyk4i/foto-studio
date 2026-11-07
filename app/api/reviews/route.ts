import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseErrorMessage } from "@/lib/supabase-error";

const MAX_BODY = 1000;

export async function POST(request: Request) {
  const body = (await request.json()) as { bookingId?: string; rating?: number; body?: string };
  const rating = Number(body.rating);

  if (!body.bookingId || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return NextResponse.json({ error: "Rating harus 1 sampai 5." }, { status: 400 });
  }

  const comment = typeof body.body === "string" ? body.body.trim().slice(0, MAX_BODY) : "";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Silakan masuk dulu." }, { status: 401 });
  }

  const { data: booking } = await supabase
    .from("bookings")
    .select("id,studio_id,status")
    .eq("id", body.bookingId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!booking) {
    return NextResponse.json({ error: "Booking tidak ditemukan." }, { status: 404 });
  }

  if (booking.status !== "completed") {
    return NextResponse.json(
      { error: "Ulasan hanya bisa ditulis setelah sesi selesai." },
      { status: 422 },
    );
  }

  const { data, error } = await supabase
    .from("reviews")
    .insert({
      booking_id: booking.id,
      studio_id: booking.studio_id,
      user_id: user.id,
      rating,
      body: comment || null,
    })
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json({ error: "Booking ini sudah diulas." }, { status: 409 });
    }
    return NextResponse.json({ error: getSupabaseErrorMessage(error) }, { status: 422 });
  }

  return NextResponse.json({ review: data }, { status: 201 });
}
