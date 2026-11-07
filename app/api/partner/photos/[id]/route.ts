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

  const body = (await request.json()) as { action?: string };
  if (body.action !== "cover") {
    return NextResponse.json({ error: "Aksi tidak dikenal." }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: photo, error: photoError } = await supabase
    .from("studio_photos")
    .select("id,url")
    .eq("id", id)
    .eq("studio_id", ctx.studio.id)
    .maybeSingle();

  if (photoError) return NextResponse.json({ error: getSupabaseErrorMessage(photoError) }, { status: 422 });
  if (!photo) return NextResponse.json({ error: "Foto bukan milik studio Anda." }, { status: 403 });

  const { error } = await supabase
    .from("studios")
    .update({ cover_url: photo.url })
    .eq("id", ctx.studio.id);

  if (error) return NextResponse.json({ error: getSupabaseErrorMessage(error) }, { status: 422 });

  return NextResponse.json({ ok: true, cover: photo.url });
}

export async function DELETE(_request: Request, { params }: Params) {
  const [{ id }, ctx] = await Promise.all([params, getPartnerContext()]);
  if (!ctx?.studio) {
    return NextResponse.json({ error: "Studio tidak ditemukan untuk akun ini." }, { status: 404 });
  }

  const supabase = await createClient();
  const { data: photo, error: photoError } = await supabase
    .from("studio_photos")
    .select("id,url")
    .eq("id", id)
    .eq("studio_id", ctx.studio.id)
    .maybeSingle();

  if (photoError) return NextResponse.json({ error: getSupabaseErrorMessage(photoError) }, { status: 422 });
  if (!photo) return NextResponse.json({ error: "Foto bukan milik studio Anda." }, { status: 403 });

  // Hapus objek fisik dulu (kalau ini file storage, bukan URL seed lama)
  if (!/^https?:\/\//i.test(photo.url)) {
    const { error: storageError } = await supabase.storage.from("studio-photos").remove([photo.url]);
    if (storageError) {
      return NextResponse.json({ error: getSupabaseErrorMessage(storageError) }, { status: 422 });
    }
  }

  const { error } = await supabase.from("studio_photos").delete().eq("id", photo.id);
  if (error) return NextResponse.json({ error: getSupabaseErrorMessage(error) }, { status: 422 });

  if (ctx.studio.cover_url === photo.url) {
    await supabase.from("studios").update({ cover_url: null }).eq("id", ctx.studio.id);
  }

  return NextResponse.json({ ok: true });
}
