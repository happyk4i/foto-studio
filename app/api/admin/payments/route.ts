import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/queries/admin";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseErrorMessage } from "@/lib/supabase-error";

const METHODS = ["transfer", "qris", "tunai", "edc"] as const;

export async function POST(request: Request) {
  const admin = await getAdminContext();
  if (!admin) return NextResponse.json({ error: "Akses khusus admin." }, { status: 403 });

  const body = (await request.json()) as {
    bookingId?: string;
    amount?: number;
    method?: string;
    paidAt?: string;
    note?: string;
  };

  const amount = Number(body.amount);
  if (!body.bookingId || !Number.isInteger(amount) || amount <= 0) {
    return NextResponse.json({ error: "Nominal pembayaran harus lebih dari 0." }, { status: 400 });
  }
  if (!body.method || !METHODS.includes(body.method as (typeof METHODS)[number])) {
    return NextResponse.json({ error: "Metode pembayaran tidak dikenal." }, { status: 400 });
  }

  const paidAt = body.paidAt ? new Date(body.paidAt) : new Date();
  if (Number.isNaN(paidAt.getTime())) {
    return NextResponse.json({ error: "Tanggal pembayaran tidak valid." }, { status: 400 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("payments")
    .insert({
      booking_id: body.bookingId,
      amount,
      method: body.method,
      paid_at: paidAt.toISOString(),
      note: body.note?.trim() || null,
      recorded_by: admin.user.id,
    })
    .select("id,amount,method,paid_at")
    .single();

  if (error) {
    if (error.code === "23514") {
      return NextResponse.json(
        { error: "Nominal melebihi sisa tagihan atau booking sudah dibatalkan." },
        { status: 422 },
      );
    }
    return NextResponse.json({ error: getSupabaseErrorMessage(error) }, { status: 400 });
  }

  return NextResponse.json({ payment: data }, { status: 201 });
}
