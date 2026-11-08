/** Unggah + penyajian gambar lewat Cloudinary (tanpa server sendiri). */
const CLOUD = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME as string | undefined;
const PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET as string | undefined;

export const cloudName = CLOUD ?? "";
export const hasPreset = Boolean(PRESET);
export const hasCloudinary = Boolean(CLOUD && PRESET);

export async function uploadImage(file: File): Promise<string> {
  if (!CLOUD || !PRESET) {
    throw new Error("Cloudinary belum diatur: isi VITE_CLOUDINARY_CLOUD_NAME dan VITE_CLOUDINARY_UPLOAD_PRESET.");
  }

  const body = new FormData();
  body.append("file", file);
  body.append("upload_preset", PRESET);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, {
    method: "POST",
    body,
  });

  if (!response.ok) {
    const detail = (await response.json().catch(() => null)) as { error?: { message?: string } } | null;
    throw new Error(detail?.error?.message ?? `Upload gagal (${response.status})`);
  }

  const data = (await response.json()) as { secure_url: string };
  return data.secure_url;
}

/** Tambahkan transformasi f_auto,q_auto,w_… pada URL Cloudinary agar ringan. */
export function deliver(url: string, width = 900): string {
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) return url;
  return url.replace("/upload/", `/upload/f_auto,q_auto,w_${width}/`);
}
