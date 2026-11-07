import type { Database } from "@/lib/supabase/database.types";
import { NextResponse } from "next/server";
import { getPartnerContext } from "@/lib/queries/partner";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseErrorMessage } from "@/lib/supabase-error";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const [{ id }, ctx] = await Promise.all([params, getPartnerContext()]);
  if (!ctx?.studio) {
    return NextResponse.json({ error: "Studio tidak ditemukan untuk akun ini." }, { status: 404 });
  }

  const body = (await request.json()) as { isActive?: boolean; price?: number };
  const patch: Database["public"]["Tables"]["packages"]["Update"] = {};
  if (typeof body.isActive === "boolean") patch.is_active = body.isActive;
  if (typeof body.price === "number" && body.price >= 0) patch.price = body.price;

  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: "Tidak ada perubahan yang dikirim." }, { status: 400 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("packages")
    .update(patch)
    .eq("id", id)
    .eq("studio_id", ctx.studio.id)
    .select("id,is_active,price")
    .maybeSingle();

  if (error) return NextResponse.json({ error: getSupabaseErrorMessage(error) }, { status: 422 });
  if (!data) return NextResponse.json({ error: "Paket bukan milik studio Anda." }, { status: 403 });

  return NextResponse.json({ package: data });
}

export async function DELETE(_request: Request, { params }: Params) {
  const [{ id }, ctx] = await Promise.all([params, getPartnerContext()]);
  if (!ctx?.studio) {
    return NextResponse.json({ error: "Studio tidak ditemukan untuk akun ini." }, { status: 404 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("packages")
    .delete()
    .eq("id", id)
    .eq("studio_id", ctx.studio.id)
    .select("id")
    .maybeSingle();

  if (error) return NextResponse.json({ error: getSupabaseErrorMessage(error) }, { status: 422 });
  if (!data) return NextResponse.json({ error: "Paket bukan milik studio Anda." }, { status: 403 });

  return NextResponse.json({ ok: true });
}
