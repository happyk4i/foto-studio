import { NextResponse } from "next/server";
import { getPartnerContext } from "@/lib/queries/partner";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseErrorMessage } from "@/lib/supabase-error";

const ALLOWED = ["confirmed", "completed", "cancelled"] as const;

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const [{ id }, ctx] = await Promise.all([params, getPartnerContext()]);
  if (!ctx?.studio) {
    return NextResponse.json({ error: "Studio tidak ditemukan untuk akun ini." }, { status: 404 });
  }

  const body = (await request.json()) as { status?: string };
  if (!body.status || !ALLOWED.includes(body.status as (typeof ALLOWED)[number])) {
    return NextResponse.json({ error: "Status tidak valid." }, { status: 400 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bookings")
    .update({ status: body.status })
    .eq("id", id)
    .eq("studio_id", ctx.studio.id)
    .select("id,code,status")
    .maybeSingle();

  if (error) return NextResponse.json({ error: getSupabaseErrorMessage(error) }, { status: 422 });
  if (!data) {
    return NextResponse.json({ error: "Booking bukan milik studio Anda." }, { status: 403 });
  }

  return NextResponse.json({ booking: data });
}
