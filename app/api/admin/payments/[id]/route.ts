import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/queries/admin";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseErrorMessage } from "@/lib/supabase-error";

type Params = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, { params }: Params) {
  const [{ id }, admin] = await Promise.all([params, getAdminContext()]);
  if (!admin) return NextResponse.json({ error: "Akses khusus admin." }, { status: 403 });

  const supabase = await createClient();
  const { error } = await supabase.from("payments").delete().eq("id", id);

  if (error) return NextResponse.json({ error: getSupabaseErrorMessage(error) }, { status: 422 });
  return NextResponse.json({ ok: true });
}
