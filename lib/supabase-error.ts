/**
 * Satu titik terjemahan error Supabase → pesan manusiawi.
 * Jangan pernah menampilkan error.message mentah di UI.
 */
const ERROR_MESSAGES: Record<string, string> = {
  "23505": "Data ini sudah ada, coba nilai lain.",
  "23503": "Data terkait tidak ditemukan atau masih dipakai data lain.",
  "23502": "Ada field wajib yang belum diisi.",
  "23514": "Nilai melebihi batas yang diizinkan.",
  "42501": "Anda tidak punya akses untuk melakukan aksi ini.",
  "22P02": "Format data yang dikirim tidak valid.",
  "23P01": "Jadwal tersebut sudah terisi. Silakan pilih slot lain.",
  PGRST116: "Data tidak ditemukan.",
  invalid_credentials: "Email atau password salah.",
  email_not_confirmed: "Verifikasi email dulu sebelum login.",
  user_already_exists: "Email sudah terdaftar.",
  weak_password: "Password terlalu lemah, gunakan minimal 8 karakter.",
  over_request_rate_limit: "Terlalu banyak percobaan, coba lagi beberapa saat lagi.",
  over_email_send_rate_limit: "Terlalu banyak email terkirim, coba lagi nanti.",
};

export function getSupabaseErrorMessage(error: unknown): string {
  const code = (error as { code?: string } | null)?.code;
  if (code && ERROR_MESSAGES[code]) return ERROR_MESSAGES[code];

  console.error("[Supabase error - unmapped]", error);
  return "Terjadi kesalahan, silakan coba lagi.";
}
