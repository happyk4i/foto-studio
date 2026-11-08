/** Baca isi folder Google Drive (publik / "siapa pun yang punya tautan") bila API key tersedia. */
const KEY = import.meta.env.VITE_GOOGLE_API_KEY as string | undefined;

export const hasDriveKey = Boolean(KEY);

export type DriveFile = { id: string; name: string; thumbnail: string; link: string };

/** Ambil folder id dari tautan Drive: /folders/<id>, ?id=<id>, atau id mentah. */
export function folderIdFromUrl(url: string): string {
  const value = url.trim();
  const folder = value.match(/\/folders\/([A-Za-z0-9_-]{10,})/);
  if (folder) return folder[1];
  const query = value.match(/[?&]id=([A-Za-z0-9_-]{10,})/);
  if (query) return query[1];
  if (/^[A-Za-z0-9_-]{10,}$/.test(value)) return value;
  return "";
}

export async function driveList(folderId: string): Promise<{ files: DriveFile[]; error?: string }> {
  if (!KEY) return { files: [], error: "no-key" };

  const params = new URLSearchParams({
    q: `'${folderId}' in parents and mimeType contains 'image/' and trashed = false`,
    key: KEY,
    fields: "files(id,name,thumbnailLink,webViewLink)",
    pageSize: "200",
    orderBy: "name",
  });

  try {
    const response = await fetch(`https://www.googleapis.com/drive/v3/files?${params}`);
    if (!response.ok) {
      const code =
        response.status === 404
          ? "folder tidak ditemukan"
          : response.status === 403
            ? "folder tidak bisa dibaca (pastikan dibagikan ke publik)"
            : response.status === 400
              ? "API key ditolak"
              : `HTTP ${response.status}`;
      return { files: [], error: code };
    }
    const data = (await response.json()) as {
      files?: { id: string; name: string; thumbnailLink?: string; webViewLink?: string }[];
    };
    return {
      files: (data.files ?? []).map((file) => ({
        id: file.id,
        name: file.name,
        thumbnail: (file.thumbnailLink ?? "").replace(/=s\d+$/, "=s600"),
        link: file.webViewLink ?? `https://drive.google.com/file/d/${file.id}/view`,
      })),
    };
  } catch (error) {
    return { files: [], error: error instanceof Error ? error.message : "gagal" };
  }
}
