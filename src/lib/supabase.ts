import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/**
 * Tanpa Next.js tidak ada server: semua akses data dari browser.
 * Pengamannya RLS di Postgres — bukan kunci anon (kunci itu publik).
 */
export const supabase = createClient(url ?? "http://localhost:54321", key ?? "public-anon-key", {
  auth: { persistSession: true, autoRefreshToken: true },
});

export const hasSupabase = Boolean(url && key);
