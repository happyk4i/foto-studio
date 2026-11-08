import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useGallery, useServices } from "@/hooks/use-admin";
import { cloudName, deliver, hasCloudinary, uploadImage } from "@/lib/cloudinary";
import { addGalleryItem, deleteGalleryItem } from "@/lib/queries";

export function AdminPortofolio() {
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
    try {
      const secureUrl = await uploadImage(file);
      add.mutate({ url: secureUrl, category });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload gagal.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="max-w-[900px]">
      <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink">Portofolio</h1>
      <p className="mt-1 text-[14px] text-ink-soft">
        Foto portofolio yang tampil di halaman Portofolio dan beranda. Semua gambar diunggah ke
        Cloudinary.
      </p>

      {!hasCloudinary && (
        <p className="mt-3 rounded-lg border border-warning/40 bg-warning/10 p-3 text-[12.5px] text-ink">
          {cloudName ? (
            <>
              Cloud name <strong>{cloudName}</strong> sudah terpasang, tetapi{" "}
              <strong>upload preset unsigned belum ada</strong>. Di dashboard Cloudinary buka
              Settings → Upload → Add upload preset, set Signing Mode = <em>Unsigned</em>, lalu isi
              namanya ke <code>VITE_CLOUDINARY_UPLOAD_PRESET</code>.
            </>
          ) : (
            <>
              Cloudinary belum diatur. Isi <code>VITE_CLOUDINARY_CLOUD_NAME</code> dan{" "}
              <code>VITE_CLOUDINARY_UPLOAD_PRESET</code> (unsigned preset) di <code>.env.local</code>,
              lalu build ulang.
            </>
          )}{" "}
          Sementara itu Anda masih bisa menempel URL gambar langsung.
        </p>
      )}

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
            <span className="text-[12px] text-ink-soft">Upload ke Cloudinary</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={uploading || !hasCloudinary}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void onUpload(file);
                event.target.value = "";
              }}
              className="mt-1 block min-h-10 w-full text-[13px] text-ink-soft file:mr-3 file:min-h-10 file:rounded-full file:border-0 file:bg-surface-muted file:px-3 file:text-[12.5px] file:font-semibold file:text-ink disabled:opacity-50"
            />
          </label>
        </div>

        <div className="mt-3 flex flex-wrap items-end gap-2">
          <label className="block flex-1">
            <span className="text-[12px] text-ink-soft">atau tempel URL gambar</span>
            <input
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="https://res.cloudinary.com/…/foto.jpg"
              className="mt-1 min-h-10 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[13.5px] text-ink"
            />
          </label>
          <Button size="sm" disabled={!url || add.isPending} onClick={() => add.mutate({ url: url.trim(), category })}>
            Tambah
          </Button>
        </div>
        {uploading && <p className="mt-2 text-[12.5px] text-ink-soft">Mengunggah ke Cloudinary…</p>}
      </div>

      {photos.length === 0 ? (
        <p className="mt-4 rounded-lg border border-dashed border-line bg-surface/60 p-6 text-[13.5px] text-ink-soft">
          Belum ada foto.
        </p>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {photos.map((photo) => (
            <li key={photo.id} className="overflow-hidden rounded-[var(--radius-md)] border border-line bg-surface">
              <img
                src={deliver(photo.url, 500)}
                alt={photo.alt ?? "Foto portofolio"}
                loading="lazy"
                className="aspect-square w-full object-cover"
              />
              <div className="flex items-center justify-between gap-2 p-2">
                <span className="truncate text-[11.5px] text-ink-soft">{photo.category}</span>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm("Hapus foto ini dari portofolio?")) return;
                    try {
                      await deleteGalleryItem(photo.id);
                      toast.success("Foto dihapus dari portofolio.");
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
          ))}
        </ul>
      )}
    </div>
  );
}
