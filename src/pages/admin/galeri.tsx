import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useGallery, useServices } from "@/hooks/use-admin";
import { addGalleryItem, deleteGalleryItem } from "@/lib/queries";
import { supabase } from "@/lib/supabase";

export function AdminGaleri() {
  const { data: photos = [] } = useGallery();
  const { data: services = [] } = useServices();
  const queryClient = useQueryClient();
  const [category, setCategory] = useState("studio");
  const [url, setUrl] = useState("");
  const [uploading, setUploading] = useState(false);

  const add = useMutation({
    mutationFn: (payload: { url: string; category: string }) => addGalleryItem(payload),
    onSuccess: async () => {
      toast.success("Foto ditambahkan.");
      setUrl("");
      await queryClient.invalidateQueries();
    },
    onError: () => toast.error("Gagal menambahkan foto."),
  });

  async function onUpload(file: File) {
    setUploading(true);
    const path = `${Date.now()}-${file.name.replace(/[^a-z0-9.]+/gi, "-").toLowerCase()}`;
    const { error } = await supabase.storage.from("gallery").upload(path, file, { upsert: false });
    setUploading(false);

    if (error) {
      toast.error(error.message.includes("exceeded") ? "Ukuran foto terlalu besar." : "Upload gagal.");
      return;
    }
    add.mutate({ url: path, category });
  }

  return (
    <div className="max-w-[900px]">
      <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink">Galeri</h1>
      <p className="mt-1 text-[14px] text-ink-soft">
        Foto di sini muncul di halaman Galeri dan beranda. Maksimal 5 MB, format JPG/PNG/WebP.
      </p>

      <div className="mt-5 rounded-lg border border-line bg-surface p-4">
        <div className="flex flex-wrap items-end gap-2">
          <label className="block">
            <span className="text-[12px] text-ink-soft">Kategori</span>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="mt-1 min-h-10 rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[13.5px] text-ink"
            >
              <option value="studio">Studio</option>
              {services.map((service) => (
                <option key={service.slug} value={service.slug}>
                  {service.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-[12px] text-ink-soft">Upload file</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={uploading}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void onUpload(file);
                event.target.value = "";
              }}
              className="mt-1 block min-h-10 w-full text-[13px] text-ink-soft file:mr-3 file:min-h-10 file:rounded-full file:border-0 file:bg-surface-muted file:px-3 file:text-[12.5px] file:font-semibold file:text-ink"
            />
          </label>
        </div>

        <div className="mt-3 flex flex-wrap items-end gap-2">
          <label className="block flex-1">
            <span className="text-[12px] text-ink-soft">atau tempel URL foto</span>
            <input
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="https://…"
              className="mt-1 min-h-10 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[13.5px] text-ink"
            />
          </label>
          <Button
            size="sm"
            disabled={!url || add.isPending}
            onClick={() => add.mutate({ url: url.trim(), category })}
          >
            Tambah
          </Button>
        </div>
        {uploading && <p className="mt-2 text-[12.5px] text-ink-soft">Mengunggah…</p>}
      </div>

      {photos.length === 0 ? (
        <p className="mt-4 rounded-lg border border-dashed border-line bg-surface/60 p-6 text-[13.5px] text-ink-soft">
          Belum ada foto.
        </p>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {photos.map((photo) => {
            const src = /^https?:\/\//i.test(photo.url)
              ? photo.url
              : supabase.storage.from("gallery").getPublicUrl(photo.url).data.publicUrl;
            return (
              <li key={photo.id} className="overflow-hidden rounded-[var(--radius-md)] border border-line bg-surface">
                <img
                  src={src}
                  alt={photo.alt ?? "Foto galeri"}
                  loading="lazy"
                  className="aspect-square w-full object-cover"
                />
                <div className="flex items-center justify-between gap-2 p-2">
                  <span className="truncate text-[11.5px] text-ink-soft">{photo.category}</span>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm("Hapus foto ini?")) return;
                      try {
                        await deleteGalleryItem(photo.id, photo.url);
                        toast.success("Foto dihapus.");
                        await queryClient.invalidateQueries();
                      } catch {
                        toast.error("Gagal menghapus foto.");
                      }
                    }}
                    className="text-[11.5px] font-bold text-error"
                  >
                    Hapus
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
