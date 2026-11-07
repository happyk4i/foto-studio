import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/queries/admin";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseErrorMessage } from "@/lib/supabase-error";

type Params = { params: Promise<{ id: string }> };

const STATUSES = ["pending", "confirmed", "completed", "cancelled"] as const;

export async function PATCH(request: Request, { params }: Params) {
  const [{ id }, admin] = await Promise.all([params, getAdminContext()]);
  if (!admin) return NextResponse.json({ error: "Akses khusus admin." }, { status: 403 });

  const body = (await request.json()) as { status?: string };
  if (!body.status || !STATUSES.includes(body.status as (typeof STATUSES)[number])) {
    return NextResponse.json({ error: "Status tidak dikenal." }, { status: 400 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bookings")
    .update({ status: body.status })
    .eq("id", id)
    .select("id,status")
    .maybeSingle();

  if (error) return NextResponse.json({ error: getSupabaseErrorMessage(error) }, { status: 422 });
  if (!data) return NextResponse.json({ error: "Booking tidak ditemukan." }, { status: 404 });

  return NextResponse.json({ booking: data });
}
