import { NextResponse } from "next/server";
import { getPartnerContext } from "@/lib/queries/partner";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseErrorMessage } from "@/lib/supabase-error";

export async function POST(request: Request) {
  const ctx = await getPartnerContext();
  if (!ctx?.studio) {
    return NextResponse.json({ error: "Studio tidak ditemukan untuk akun ini." }, { status: 404 });
  }

  const body = (await request.json()) as { path?: string; alt?: string };
  const path = body.path?.trim();

  // Path wajib berada di folder studio milik partner — cegah menempelkan file studio lain.
  if (!path || !path.startsWith(`${ctx.studio.id}/`)) {
    return NextResponse.json({ error: "Path foto tidak valid." }, { status: 400 });
  }

  const supabase = await createClient();

  const { data: last } = await supabase
    .from("studio_photos")
    .select("sort_order")
    .eq("studio_id", ctx.studio.id)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data, error } = await supabase
    .from("studio_photos")
    .insert({
      studio_id: ctx.studio.id,
      url: path,
      alt: body.alt?.trim() || `Foto ${ctx.studio.name}`,
      sort_order: (last?.sort_order ?? 0) + 1,
    })
    .select("id,url,alt,sort_order")
    .single();

  if (error) {
    return NextResponse.json({ error: getSupabaseErrorMessage(error) }, { status: 422 });
  }

  return NextResponse.json({ photo: data }, { status: 201 });
}
