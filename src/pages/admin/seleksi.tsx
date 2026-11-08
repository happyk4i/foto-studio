import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  adminGalleries,
  deleteGallery,
  galleryPicks,
  resetGalleryDownloads,
  saveGallery,
} from "@/lib/queries";
import { folderIdFromUrl, hasDriveKey } from "@/lib/drive";
import type { ClientGallery } from "@/lib/types";

type Draft = {
  id: string | null;
  title: string;
  driveUrl: string;
  pin: string;
  downloadLimit: string;
  expiresOn: string;
  bookingCode: string;
  isOpen: boolean;
};

const emptyDraft: Draft = {
  id: null,
  title: "",
  driveUrl: "",
  pin: "",
  downloadLimit: "0",
  expiresOn: "",
  bookingCode: "",
  isOpen: true,
};

export function AdminSeleksi() {
  const { data: galleries = [] } = useQuery({ queryKey: ["admin", "galleries"], queryFn: adminGalleries });
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  const save = useMutation({
    mutationFn: async (input: Draft) => {
      const folderId = folderIdFromUrl(input.driveUrl);
      if (!folderId) throw new Error("Tautan Google Drive tidak dikenali.");
      return saveGallery({
        id: input.id,
        title: input.title,
        driveUrl: input.driveUrl,
        folderId,
        pin: input.pin || undefined,
        downloadLimit: Number(input.downloadLimit) || 0,
        expiresOn: input.expiresOn || null,
        isOpen: input.isOpen,
        bookingCode: input.bookingCode,
      });
    },
    onSuccess: async (code) => {
      toast.success(`Galeri disimpan: ${code}`);
      setDraft(null);
      await queryClient.invalidateQueries();
    },
    onError: (error: Error) => toast.error(error.message.slice(0, 120)),
  });

  const linkFor = (code: string) => `${window.location.origin}/seleksi/${code}`;

  return (
    <div className="max-w-[900px]">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink">Seleksi foto</h1>
          <p className="mt-1 text-[14px] text-ink-soft">
            Galeri klien dari folder Google Drive + PIN. Klien hanya bisa melihat dan memilih.
          </p>
        </div>
        <Button size="sm" onClick={() => setDraft({ ...emptyDraft })}>
          + Galeri baru
        </Button>
      </div>

      {!hasDriveKey && (
        <p className="mt-3 rounded-lg border border-line bg-surface-muted/60 p-3 text-[12.5px] text-ink-soft">
          Tanpa <code>VITE_GOOGLE_API_KEY</code>, halaman klien menampilkan folder Drive dalam mode lihat
          saja dan klien menuliskan nama file yang dipilih. Isi API key (Google Cloud → Drive API, gratis)
          agar klien bisa mengklik thumbnail langsung.
        </p>
      )}

      {draft && (
        <form
          className="mt-4 rounded-lg border border-primary/40 bg-surface p-4"
          onSubmit={(event) => {
            event.preventDefault();
            save.mutate(draft);
          }}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="text-[12px] text-ink-soft">Judul galeri</span>
              <input
                required
                value={draft.title}
                onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                placeholder="Prewedding Rina & Dedi"
                className="mt-1 min-h-10 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[13.5px] text-ink"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="text-[12px] text-ink-soft">Tautan folder Google Drive</span>
              <input
                required
                value={draft.driveUrl}
                onChange={(event) => setDraft({ ...draft, driveUrl: event.target.value })}
                placeholder="https://drive.google.com/drive/folders/…"
                className="mt-1 min-h-10 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[13.5px] text-ink"
              />
              <span className="mt-1 block text-[11.5px] text-ink-soft">
                Bagikan folder dengan akses “siapa pun yang memiliki tautan · hanya lihat”.
              </span>
            </label>
            <label className="block">
              <span className="text-[12px] text-ink-soft">PIN akses klien (4–6 digit)</span>
              <input
                value={draft.pin}
                onChange={(event) => setDraft({ ...draft, pin: event.target.value })}
                placeholder={draft.id ? "kosongkan bila tidak diubah" : "1234"}
                inputMode="numeric"
                className="mt-1 min-h-10 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[13.5px] text-ink"
              />
            </label>
            <label className="block">
              <span className="text-[12px] text-ink-soft">Batas unduh foto (0 = tanpa batas)</span>
              <input
                type="number"
                min={0}
                max={500}
                value={draft.downloadLimit}
                onChange={(event) => setDraft({ ...draft, downloadLimit: event.target.value })}
                className="mt-1 min-h-10 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[13.5px] text-ink"
              />
              <span className="mt-1 block text-[11.5px] text-ink-soft">
                Isi 0 bila klien boleh mengunduh sebanyak apa pun.
              </span>
            </label>
            <label className="block">
              <span className="text-[12px] text-ink-soft">Berlaku sampai (opsional)</span>
              <input
                type="date"
                value={draft.expiresOn}
                onChange={(event) => setDraft({ ...draft, expiresOn: event.target.value })}
                className="mt-1 min-h-10 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[13.5px] text-ink"
              />
            </label>
            <label className="block">
              <span className="text-[12px] text-ink-soft">Kode booking (opsional)</span>
              <input
                value={draft.bookingCode}
                onChange={(event) => setDraft({ ...draft, bookingCode: event.target.value })}
                placeholder="MS-261108-A1B2C"
                className="mt-1 min-h-10 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[13.5px] text-ink"
              />
            </label>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-[13px] text-ink">
              <input
                type="checkbox"
                checked={draft.isOpen}
                onChange={(event) => setDraft({ ...draft, isOpen: event.target.checked })}
                className="size-4 accent-[var(--color-primary)]"
              />
              Buka akses klien
            </label>
            <div className="ml-auto flex gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setDraft(null)}>
                Batal
              </Button>
              <Button type="submit" size="sm" disabled={save.isPending}>
                {save.isPending ? "Menyimpan…" : "Simpan galeri"}
              </Button>
            </div>
          </div>
        </form>
      )}

      {galleries.length === 0 ? (
        <p className="mt-4 rounded-lg border border-dashed border-line bg-surface/60 p-6 text-[13.5px] text-ink-soft">
          Belum ada galeri seleksi.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {galleries.map((gallery) => (
            <li key={gallery.id} className="rounded-lg border border-line bg-surface p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[14px] font-bold text-ink">{gallery.title}</span>
                    <Badge intent={gallery.is_open ? "success" : "neutral"} size="sm">
                      {gallery.is_open ? "buka" : "tutup"}
                    </Badge>
                    <span className="font-mono text-[11.5px] text-ink-soft">{gallery.code}</span>
                  </div>
                  <p className="mt-1 text-[12.5px] text-ink-soft">
                    Batas unduh {gallery.download_limit === 0 ? "tanpa batas" : gallery.download_limit} ·{" "}
                    {gallery.expires_on ? `sampai ${gallery.expires_on}` : "tanpa batas waktu"}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      void navigator.clipboard.writeText(linkFor(gallery.code));
                      toast.success("Tautan klien disalin.");
                    }}
                  >
                    Salin tautan
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      setDraft({
                        id: gallery.id,
                        title: gallery.title,
                        driveUrl: gallery.drive_url,
                        pin: "",
                        downloadLimit: String(gallery.download_limit),
                        expiresOn: gallery.expires_on ?? "",
                        bookingCode: "",
                        isOpen: gallery.is_open,
                      })
                    }
                  >
                    Ubah
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setOpenId(openId === gallery.id ? null : gallery.id)}>
                    {openId === gallery.id ? "Tutup pilihan" : "Lihat pilihan"}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={async () => {
                      try {
                        const freed = await resetGalleryDownloads(gallery.id);
                        toast.success(
                          freed > 0
                            ? `${freed} foto dibuka kembali. Klien bisa memilih lagi.`
                            : "Belum ada foto yang diunduh.",
                        );
                        await queryClient.invalidateQueries();
                      } catch {
                        toast.error("Gagal membuka kunci unduhan.");
                      }
                    }}
                  >
                    Buka kunci unduhan
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-error"
                    onClick={async () => {
                      if (!window.confirm(`Hapus galeri "${gallery.title}" beserta pilihan klien?`)) return;
                      try {
                        await deleteGallery(gallery.id);
                        toast.success("Galeri dihapus.");
                        await queryClient.invalidateQueries();
                      } catch {
                        toast.error("Gagal menghapus galeri.");
                      }
                    }}
                  >
                    Hapus
                  </Button>
                </div>
              </div>

              {openId === gallery.id && <PickList gallery={gallery} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function PickList({ gallery }: { gallery: ClientGallery }) {
  const { data: picks = [] } = useQuery({
    queryKey: ["admin", "picks", gallery.id],
    queryFn: () => galleryPicks(gallery.id),
  });

  if (picks.length === 0) {
    return <p className="mt-3 text-[12.5px] text-ink-soft">Klien belum memilih foto.</p>;
  }

  return (
    <div className="mt-3 rounded-[var(--radius-md)] bg-surface-muted/50 p-3">
      <p className="text-[12px] font-bold text-ink">
        {picks.length} dipilih
        {gallery.download_limit === 0 ? " · tanpa batas unduh" : ` · dari batas ${gallery.download_limit}`}
      </p>
      <ol className="mt-1.5 list-inside list-decimal text-[12.5px] text-ink-soft">
        {picks.map((pick) => (
          <li key={pick.id as string}>
            {(pick.file_name as string) ?? (pick.file_id as string)}
            {pick.note ? ` — ${pick.note as string}` : ""}
            {pick.downloaded_at ? (
              <span className="ml-1.5 text-[11px] font-bold text-success">sudah diunduh</span>
            ) : null}
          </li>
        ))}
      </ol>
      <Button
        size="sm"
        variant="secondary"
        className="mt-2"
        onClick={() => {
          void navigator.clipboard.writeText(
            picks.map((pick) => (pick.file_name as string) ?? (pick.file_id as string)).join("\n"),
          );
          toast.success("Daftar nama file disalin.");
        }}
      >
        Salin nama file
      </Button>
    </div>
  );
}
