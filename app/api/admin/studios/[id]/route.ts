import { NextResponse } from "next/server";
import type { Database } from "@/lib/supabase/database.types";
import { getAdminContext } from "@/lib/queries/admin";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseErrorMessage } from "@/lib/supabase-error";

type Params = { params: Promise<{ id: string }> };

const STATUSES = ["draft", "published", "archived"] as const;

export async function PATCH(request: Request, { params }: Params) {
  const [{ id }, admin] = await Promise.all([params, getAdminContext()]);
  if (!admin) return NextResponse.json({ error: "Akses khusus admin." }, { status: 403 });

  const body = (await request.json()) as {
    status?: string;
    name?: string;
    city?: string;
    description?: string;
    priceFrom?: number;
  };

  const patch: Database["public"]["Tables"]["studios"]["Update"] = {};

  if (body.status !== undefined) {
    if (!STATUSES.includes(body.status as (typeof STATUSES)[number])) {
      return NextResponse.json({ error: "Status tidak dikenal." }, { status: 400 });
    }
    patch.status = body.status;
  }
  if (typeof body.name === "string" && body.name.trim()) patch.name = body.name.trim();
  if (typeof body.city === "string" && body.city.trim()) patch.city = body.city.trim();
  if (typeof body.description === "string") patch.description = body.description.trim();
  if (typeof body.priceFrom === "number" && Number.isInteger(body.priceFrom) && body.priceFrom >= 0) {
    patch.price_from = body.priceFrom;
  }

  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: "Tidak ada perubahan." }, { status: 400 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("studios")
    .update(patch)
    .eq("id", id)
    .select("id,status,name,price_from")
    .maybeSingle();

  if (error) return NextResponse.json({ error: getSupabaseErrorMessage(error) }, { status: 422 });
  if (!data) return NextResponse.json({ error: "Studio tidak ditemukan." }, { status: 404 });

  return NextResponse.json({ studio: data });
}
