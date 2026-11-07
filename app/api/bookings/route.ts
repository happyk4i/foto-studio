import { NextResponse } from "next/server";
import { createBooking } from "@/lib/queries/bookings";
import { getSupabaseErrorMessage } from "@/lib/supabase-error";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    studioId?: string;
    packageId?: string;
    startAt?: string;
    endAt?: string;
    totalPrice?: number;
    notes?: string;
  };

  if (!body.studioId || !body.packageId || !body.startAt || !body.endAt || !body.totalPrice) {
    return NextResponse.json({ error: "Data booking belum lengkap." }, { status: 400 });
  }

  try {
    const booking = await createBooking({
      studioId: body.studioId,
      packageId: body.packageId,
      startAt: body.startAt,
      endAt: body.endAt,
      totalPrice: body.totalPrice,
      notes: body.notes,
    });
    return NextResponse.json({ booking }, { status: 201 });
  } catch (error) {
    const message = getSupabaseErrorMessage(error);
    const status = (error as { code?: string })?.code === "42501" ? 403 : 422;
    return NextResponse.json({ error: message }, { status });
  }
}
