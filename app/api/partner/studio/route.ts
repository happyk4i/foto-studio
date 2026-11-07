import type { Database } from "@/lib/supabase/database.types";
import { NextResponse } from "next/server";
import { getPartnerContext } from "@/lib/queries/partner";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseErrorMessage } from "@/lib/supabase-error";

export async function PATCH(request: Request) {
  const ctx = await getPartnerContext();
  if (!ctx?.studio) {
    return NextResponse.json({ error: "Studio tidak ditemukan untuk akun ini." }, { status: 404 });
  }

  const body = (await request.json()) as {
    name?: string;
    city?: string;
    description?: string;
    priceFrom?: number;
    status?: string;
  };

  const patch: Database["public"]["Tables"]["studios"]["Update"] = {};
  if (body.name?.trim()) patch.name = body.name.trim();
  if (body.city?.trim()) patch.city = body.city.trim();
  if (body.description !== undefined) patch.description = body.description.trim() || null;
  if (typeof body.priceFrom === "number" && body.priceFrom >= 0) patch.price_from = body.priceFrom;
  if (body.status && ["draft", "published", "archived"].includes(body.status)) {
    patch.status = body.status;
  }

  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: "Tidak ada perubahan yang dikirim." }, { status: 400 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("studios")
    .update(patch)
    .eq("id", ctx.studio.id)
    .select("id,name,city,description,price_from,status")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: getSupabaseErrorMessage(error) }, { status: 422 });
  }
  if (!data) {
    return NextResponse.json({ error: "Studio ini bukan milik akun Anda." }, { status: 403 });
  }

  return NextResponse.json({ studio: data });
}
