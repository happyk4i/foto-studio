import { NextResponse } from "next/server";
import { getPartnerContext } from "@/lib/queries/partner";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseErrorMessage } from "@/lib/supabase-error";

export async function POST(request: Request) {
  const ctx = await getPartnerContext();
  if (!ctx?.studio) {
    return NextResponse.json({ error: "Studio tidak ditemukan untuk akun ini." }, { status: 404 });
  }

  const body = (await request.json()) as {
    name?: string;
    durationMinutes?: number;
    price?: number;
    includes?: string;
    isSelfService?: boolean;
  };

  const name = body.name?.trim();
  const duration = Number(body.durationMinutes);
  const price = Number(body.price);

  if (!name || !Number.isFinite(duration) || duration <= 0 || !Number.isFinite(price) || price < 0) {
    return NextResponse.json({ error: "Nama, durasi, dan harga paket wajib valid." }, { status: 400 });
  }

  const includes = (body.includes ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("packages")
    .insert({
      studio_id: ctx.studio.id,
      name,
      duration_minutes: duration,
      price,
      includes,
      is_self_service: Boolean(body.isSelfService),
    })
    .select("id,name,duration_minutes,price,includes,is_self_service,is_active")
    .single();

  if (error) {
    return NextResponse.json({ error: getSupabaseErrorMessage(error) }, { status: 422 });
  }

  return NextResponse.json({ package: data }, { status: 201 });
}
