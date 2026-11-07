import { photoUrl } from "@/lib/storage";
import { createClient } from "@/lib/supabase/server";

export type PartnerStudio = {
  id: string;
  slug: string;
  name: string;
  city: string;
  description: string | null;
  price_from: number;
  status: "draft" | "published" | "archived";
  rating_avg: number;
  review_count: number;
  cover_url: string | null;
};

/** Konteks partner: user login + role + studio yang dia miliki (kalau ada). */
export async function getPartnerContext() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id,full_name,role")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || (profile.role !== "partner" && profile.role !== "admin")) {
    return { user, profile, studio: null as PartnerStudio | null };
  }

  const { data: studio } = await supabase
    .from("studios")
    .select("id,slug,name,city,description,price_from,status,rating_avg,review_count,cover_url")
    .eq("owner_id", user.id)
    .maybeSingle();

  return { user, profile, studio: (studio ?? null) as PartnerStudio | null };
}

export async function getPartnerBookings(studioId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bookings")
    .select("id,code,start_at,end_at,status,total_price,notes,packages(name,duration_minutes)")
    .eq("studio_id", studioId)
    .order("start_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map((row) => ({
    ...row,
    status: row.status as "pending" | "confirmed" | "completed" | "cancelled",
  }));
}

export async function getPartnerPackages(studioId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("packages")
    .select("id,name,duration_minutes,price,includes,is_self_service,is_active")
    .eq("studio_id", studioId)
    .order("price", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function getPartnerPhotos(studioId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("studio_photos")
    .select("id,url,alt,sort_order")
    .eq("studio_id", studioId)
    .order("sort_order", { ascending: true });

  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id,
    path: row.url,
    src: photoUrl(row.url),
    alt: row.alt ?? "",
  }));
}

export function summarize(bookings: { status: string; total_price: number }[]) {
  const today = new Date();
  const thisMonth = bookings.filter((b) => {
    const d = new Date();
    return d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear();
  });

  return {
    total: bookings.length,
    pending: bookings.filter((b) => b.status === "pending").length,
    confirmed: bookings.filter((b) => b.status === "confirmed").length,
    revenue: bookings
      .filter((b) => b.status === "confirmed" || b.status === "completed")
      .reduce((sum, b) => sum + b.total_price, 0),
    thisMonth: thisMonth.length,
  };
}
