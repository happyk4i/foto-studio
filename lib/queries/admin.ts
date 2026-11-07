import { createClient } from "@/lib/supabase/server";

export type AdminStudio = {
  id: string;
  slug: string;
  name: string;
  city: string;
  status: "draft" | "published" | "archived";
  price_from: number;
  rating_avg: number;
  review_count: number;
  owner: string | null;
};

export type AdminReview = {
  id: string;
  rating: number;
  body: string | null;
  is_published: boolean;
  created_at: string;
  author: string | null;
  studio: string | null;
  studioSlug: string | null;
};

export async function getAdminContext() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role,full_name")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") return null;
  return { user, profile };
}

export async function getMyRole() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  return (data?.role ?? "customer") as "customer" | "partner" | "admin";
}

export async function listAdminStudios(): Promise<AdminStudio[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("studios")
    .select("id,slug,name,city,status,price_from,rating_avg,review_count,owner_id,profiles!studios_owner_id_fkey(full_name)")
    .order("name");

  if (error) throw error;

  return (data ?? []).map((row) => {
    const owner = (row as unknown as { profiles: { full_name: string | null } | { full_name: string | null }[] | null })
      .profiles;
    return {
      id: row.id as string,
      slug: row.slug as string,
      name: row.name as string,
      city: row.city as string,
      status: row.status as AdminStudio["status"],
      price_from: row.price_from as number,
      rating_avg: Number(row.rating_avg),
      review_count: row.review_count as number,
      owner: (Array.isArray(owner) ? owner[0] : owner)?.full_name ?? null,
    };
  });
}

export async function listAdminReviews(): Promise<AdminReview[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reviews")
    .select("id,rating,body,is_published,created_at,user_id,studios(name,slug),profiles(full_name)")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) throw error;

  return (data ?? []).map((row) => {
    const r = row as unknown as {
      studios: { name: string; slug: string } | { name: string; slug: string }[] | null;
      profiles: { full_name: string | null } | { full_name: string | null }[] | null;
    };
    const studio = Array.isArray(r.studios) ? r.studios[0] : r.studios;
    const profile = Array.isArray(r.profiles) ? r.profiles[0] : r.profiles;
    return {
      id: row.id as string,
      rating: row.rating as number,
      body: row.body as string | null,
      is_published: row.is_published as boolean,
      created_at: row.created_at as string,
      author: profile?.full_name ?? null,
      studio: studio?.name ?? null,
      studioSlug: studio?.slug ?? null,
    };
  });
}

export async function adminStats() {
  const supabase = await createClient();
  const [studios, bookings, reviews] = await Promise.all([
    supabase.from("studios").select("status"),
    supabase.from("bookings").select("status,total_price"),
    supabase.from("reviews").select("is_published"),
  ]);

  const s = studios.data ?? [];
  const b = bookings.data ?? [];
  const v = reviews.data ?? [];

  return {
    studioTotal: s.length,
    studioPublished: s.filter((x) => x.status === "published").length,
    bookingTotal: b.length,
    bookingPending: b.filter((x) => x.status === "pending").length,
    revenue: b
      .filter((x) => x.status === "confirmed" || x.status === "completed")
      .reduce((sum, x) => sum + ((x.total_price as number) ?? 0), 0),
    reviewTotal: v.length,
    reviewHidden: v.filter((x) => !x.is_published).length,
  };
}
