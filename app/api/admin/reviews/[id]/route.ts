import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/queries/admin";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseErrorMessage } from "@/lib/supabase-error";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const [{ id }, admin] = await Promise.all([params, getAdminContext()]);
  if (!admin) return NextResponse.json({ error: "Akses khusus admin." }, { status: 403 });

  const body = (await request.json()) as { isPublished?: boolean };
  if (typeof body.isPublished !== "boolean") {
    return NextResponse.json({ error: "Nilai isPublished wajib boolean." }, { status: 400 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reviews")
    .update({ is_published: body.isPublished })
    .eq("id", id)
    .select("id,is_published")
    .maybeSingle();

  if (error) return NextResponse.json({ error: getSupabaseErrorMessage(error) }, { status: 422 });
  if (!data) return NextResponse.json({ error: "Ulasan tidak ditemukan." }, { status: 404 });

  return NextResponse.json({ review: data });
}
