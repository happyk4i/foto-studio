/**
 * Bucket `studio-photos` publik: DB menyimpan *path* objek, bukan URL penuh.
 * Nilai lama (seed) yang masih berupa http(s) dibiarkan apa adanya.
 */
export function photoUrl(value: string | null | undefined): string {
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value;

  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return "";
  return `${base}/storage/v1/object/public/studio-photos/${value
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
}
