import { useQuery } from "@tanstack/react-query";
import { STUDIO_FALLBACK, type StudioSettings } from "@/lib/defaults";
import { hasSupabase, supabase } from "@/lib/supabase";

type Row = {
  name: string | null;
  tagline: string | null;
  city: string | null;
  address: string | null;
  phone: string | null;
  instagram: string | null;
  hours: StudioSettings["hours"] | null;
  sheet_webhook: string | null;
};

async function loadSettings(): Promise<StudioSettings> {
  if (!hasSupabase) return STUDIO_FALLBACK;

  const { data, error } = await supabase
    .from("settings")
    .select("name,tagline,city,address,phone,instagram,hours,sheet_webhook")
    .eq("id", 1)
    .maybeSingle<Row>();

  if (error || !data) return STUDIO_FALLBACK;

  return {
    name: data.name ?? STUDIO_FALLBACK.name,
    tagline: data.tagline ?? STUDIO_FALLBACK.tagline,
    city: data.city ?? STUDIO_FALLBACK.city,
    address: data.address ?? STUDIO_FALLBACK.address,
    phone: data.phone ?? STUDIO_FALLBACK.phone,
    instagram: data.instagram ?? STUDIO_FALLBACK.instagram,
    hours: data.hours?.length ? data.hours : STUDIO_FALLBACK.hours,
    sheet_webhook: data.sheet_webhook ?? "",
  };
}

export function useSettings() {
  const { data, isPending } = useQuery({ queryKey: ["settings"], queryFn: loadSettings });
  return { settings: data ?? STUDIO_FALLBACK, loading: isPending };
}
