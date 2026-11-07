import { createClient } from "@/lib/supabase/server";
import { SEED_STUDIOS } from "@/lib/seed";
import type { SessionType, Studio } from "@/lib/types";

type StudioRow = {
  slug: string;
  name: string;
  city: string;
  price_from: number;
  session_type: string;
  rating_avg: number;
  review_count: number;
  cover_url: string | null;
};

type FacilityRow = { studio_slug: string; label: string };

const hasEnv = () =>
  Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );

const toSessionType = (value: string): SessionType => {
  const map: Record<string, SessionType> = {
    prewedding: "Prewedding",
    wisuda: "Wisuda",
    keluarga: "Keluarga",
    produk: "Produk",
  };
  return map[value] ?? "Prewedding";
};

/**
 * Daftar studio published. Kalau env Supabase belum diisi (mode desain),
 * jatuh ke SEED_STUDIOS supaya halaman tetap bisa dirender.
 */
export async function listStudios(type?: SessionType): Promise<Studio[]> {
  if (!hasEnv()) {
    return type ? SEED_STUDIOS.filter((s) => s.type === type) : SEED_STUDIOS;
  }

  const supabase = await createClient();

  let query = supabase
    .from("studios")
    .select("slug,name,city,price_from,session_type,rating_avg,review_count,cover_url")
    .eq("status", "published")
    .order("rating_avg", { ascending: false });

  if (type) {
    query = query.eq(
      "session_type",
      type.toLowerCase() satisfies string,
    );
  }

  const { data, error } = await query;
  if (error) throw error;

  const rows = (data ?? []) as StudioRow[];
  const slugs = rows.map((r) => r.slug);

  let facilities: FacilityRow[] = [];
  if (slugs.length > 0) {
    const { data: facilityData, error: facilityError } = await supabase
      .from("studio_facilities")
      .select("studios!inner(slug), facilities(label)")
      .in("studios.slug", slugs);
    if (facilityError) throw facilityError;

    facilities = ((facilityData ?? []) as unknown as {
      studios: { slug: string } | { slug: string }[];
      facilities: { label: string } | { label: string }[];
    }[]).flatMap((row) => {
      const studio = Array.isArray(row.studios) ? row.studios[0] : row.studios;
      const facility = Array.isArray(row.facilities) ? row.facilities[0] : row.facilities;
      if (!studio || !facility) return [];
      return [{ studio_slug: studio.slug, label: facility.label }];
    });
  }

  return rows.map((row) => ({
    slug: row.slug,
    name: row.name,
    city: row.city,
    priceFrom: row.price_from,
    type: toSessionType(row.session_type),
    rating: Number(row.rating_avg),
    reviewCount: row.review_count,
    facilities: facilities
      .filter((f) => f.studio_slug === row.slug)
      .map((f) => f.label),
    image: row.cover_url ?? "",
    alt: `Studio foto ${row.name} di ${row.city}`,
  }));
}

export type StudioDetail = Studio & {
  id: string;
  description: string | null;
  address: string | null;
  packages: {
    id: string;
    name: string;
    durationMinutes: number;
    price: number;
    includes: string[];
    isSelfService: boolean;
  }[];
};

export async function getStudioBySlug(slug: string): Promise<StudioDetail | null> {
  if (!hasEnv()) {
    const seed = SEED_STUDIOS.find((s) => s.slug === slug);
    if (!seed) return null;
    return { ...seed, id: seed.slug, description: null, address: null, packages: [] };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("studios")
    .select(
      "id,slug,name,city,address,description,price_from,session_type,rating_avg,review_count,cover_url,packages(id,name,duration_minutes,price,includes,is_self_service)",
    )
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const row = data as unknown as StudioRow & {
    id: string;
    address: string | null;
    description: string | null;
    packages: {
      id: string;
      name: string;
      duration_minutes: number;
      price: number;
      includes: string[] | null;
      is_self_service: boolean;
    }[];
  };

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    city: row.city,
    priceFrom: row.price_from,
    type: toSessionType(row.session_type),
    rating: Number(row.rating_avg),
    reviewCount: row.review_count,
    facilities: [],
    image: row.cover_url ?? "",
    alt: `Studio foto ${row.name} di ${row.city}`,
    description: row.description,
    address: row.address,
    packages: (row.packages ?? [])
      .map((p) => ({
        id: p.id,
        name: p.name,
        durationMinutes: p.duration_minutes,
        price: p.price,
        includes: p.includes ?? [],
        isSelfService: p.is_self_service,
      }))
      .sort((a, b) => a.price - b.price),
  };
}
