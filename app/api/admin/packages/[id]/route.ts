import { NextResponse } from "next/server";
import type { Database } from "@/lib/supabase/database.types";
import { getAdminContext } from "@/lib/queries/admin";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseErrorMessage } from "@/lib/supabase-error";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const [{ id }, admin] = await Promise.all([params, getAdminContext()]);
  if (!admin) return NextResponse.json({ error: "Akses khusus admin." }, { status: 403 });

  const body = (await request.json()) as {
    name?: string;
    price?: number;
    durationMinutes?: number;
    isActive?: boolean;
  };

  const patch: Database["public"]["Tables"]["packages"]["Update"] = {};
  if (typeof body.name === "string" && body.name.trim()) patch.name = body.name.trim();
  if (typeof body.price === "number" && Number.isInteger(body.price) && body.price >= 0) patch.price = body.price;
  if (typeof body.durationMinutes === "number" && body.durationMinutes >= 15) {
    patch.duration_minutes = Math.round(body.durationMinutes);
  }
  if (typeof body.isActive === "boolean") patch.is_active = body.isActive;

  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: "Tidak ada perubahan." }, { status: 400 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("packages")
    .update(patch)
    .eq("id", id)
    .select("id,name,price,duration_minutes,is_active")
    .maybeSingle();

  if (error) return NextResponse.json({ error: getSupabaseErrorMessage(error) }, { status: 422 });
  if (!data) return NextResponse.json({ error: "Paket tidak ditemukan." }, { status: 404 });
  return NextResponse.json({ package: data });
}

export async function DELETE(_request: Request, { params }: Params) {
  const [{ id }, admin] = await Promise.all([params, getAdminContext()]);
  if (!admin) return NextResponse.json({ error: "Akses khusus admin." }, { status: 403 });

  const supabase = await createClient();
  const { error } = await supabase.from("packages").delete().eq("id", id);

  if (error) return NextResponse.json({ error: getSupabaseErrorMessage(error) }, { status: 422 });
  return NextResponse.json({ ok: true });
}
