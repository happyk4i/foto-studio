import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/queries/admin";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseErrorMessage } from "@/lib/supabase-error";

export async function POST(request: Request) {
  const admin = await getAdminContext();
  if (!admin) return NextResponse.json({ error: "Akses khusus admin." }, { status: 403 });

  const body = (await request.json()) as {
    studioId?: string;
    name?: string;
    durationMinutes?: number;
    price?: number;
    includes?: string;
    isSelfService?: boolean;
  };

  const price = Number(body.price);
  const duration = Number(body.durationMinutes);

  if (!body.studioId || !body.name?.trim()) {
    return NextResponse.json({ error: "Studio dan nama paket wajib diisi." }, { status: 400 });
  }
  if (!Number.isInteger(price) || price < 0 || !Number.isInteger(duration) || duration < 15) {
    return NextResponse.json({ error: "Harga/durasi paket tidak valid." }, { status: 400 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("packages")
    .insert({
      studio_id: body.studioId,
      name: body.name.trim(),
      duration_minutes: duration,
      price,
      includes: (body.includes ?? "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      is_self_service: Boolean(body.isSelfService),
    })
    .select("id,name,price,duration_minutes")
    .single();

  if (error) return NextResponse.json({ error: getSupabaseErrorMessage(error) }, { status: 422 });
  return NextResponse.json({ package: data }, { status: 201 });
}
