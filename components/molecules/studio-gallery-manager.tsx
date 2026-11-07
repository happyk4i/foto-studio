"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { BadgeApp } from "@/components/atoms/badge-app";
import { ButtonApp } from "@/components/atoms/button-app";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { createClient } from "@/lib/supabase/client";

export type PartnerPhoto = { id: string; path: string; src: string; alt: string };

const MAX_BYTES = 8 * 1024 * 1024;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];

async function uploadPhoto(file: File, studioId: string) {
  if (!ACCEPTED.includes(file.type)) throw new Error(`${file.name}: format harus JPG, PNG, atau WebP.`);
  if (file.size > MAX_BYTES) throw new Error(`${file.name}: ukuran maksimal 8 MB.`);

  const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "-").toLowerCase();
  const path = `${studioId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}`;

  const supabase = createClient();
  const { error: storageError } = await supabase.storage
    .from("studio-photos")
    .upload(path, file, { contentType: file.type, upsert: false });
  if (storageError) throw new Error(storageError.message);

  const response = await fetch("/api/partner/photos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ path, alt: file.name.replace(/\.[a-z0-9]+$/i, "") }),
  });
  const data = (await response.json()) as { error?: string };
  if (!response.ok) throw new Error(data.error ?? "Gagal menyimpan foto.");
}

async function patchPhoto(id: string) {
  const response = await fetch(`/api/partner/photos/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "cover" }),
  });
  const data = (await response.json()) as { error?: string };
  if (!response.ok) throw new Error(data.error ?? "Gagal menjadikan cover.");
}

async function deletePhoto(id: string) {
  const response = await fetch(`/api/partner/photos/${id}`, { method: "DELETE" });
  const data = (await response.json()) as { error?: string };
  if (!response.ok) throw new Error(data.error ?? "Gagal menghapus foto.");
}

export function StudioGalleryManager({
  studioId,
  photos,
  coverPath,
}: {
  studioId: string;
  photos: PartnerPhoto[];
  coverPath: string | null;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<{ done: number; total: number } | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const cover = useMutation({
    mutationFn: patchPhoto,
    onSuccess: () => {
      toast.success("Cover studio diperbarui.");
      router.refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: deletePhoto,
    onSuccess: () => {
      toast.success("Foto dihapus.");
      setConfirmId(null);
      router.refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    const list = Array.from(files);
    setPending({ done: 0, total: list.length });
    let failed = 0;

    for (const [index, file] of list.entries()) {
      try {
        await uploadPhoto(file, studioId);
      } catch (error) {
        failed += 1;
        toast.error(error instanceof Error ? error.message : "Upload gagal.");
      }
      setPending({ done: index + 1, total: list.length });
    }

    setPending(null);
    if (inputRef.current) inputRef.current.value = "";
    if (failed === 0) toast.success(`${list.length} foto ditambahkan.`);
    router.refresh();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED.join(",")}
          multiple
          className="sr-only"
          id="studio-photos"
          onChange={(event) => void onFiles(event.target.files)}
        />
        <ButtonApp
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={pending !== null}
        >
          {pending ? `Mengunggah ${pending.done}/${pending.total}…` : "Pilih foto"}
        </ButtonApp>
        <p className="text-[12.5px] text-ink-soft">JPG, PNG, atau WebP · maks 8 MB per foto.</p>
      </div>

      {photos.length === 0 ? (
        pending ? (
          <ul className="mt-6 grid gap-3 sm:grid-cols-3" aria-hidden="true">
            {Array.from({ length: pending.total }).map((_, i) => (
              <li key={i} className="skeleton aspect-[4/3] rounded-lg" />
            ))}
          </ul>
        ) : (
          <p className="mt-6 rounded-lg border border-dashed border-line bg-surface/60 p-6 text-[13.5px] text-ink-soft">
            Belum ada foto. Studio tanpa foto sulit dipilih customer — unggah minimal 3 foto.
          </p>
        )
      ) : (
        <ul className="mt-6 grid gap-3 sm:grid-cols-3">
          {photos.map((photo) => {
            const isCover = photo.path === coverPath;
            return (
              <li key={photo.id} className="overflow-hidden rounded-lg border border-line bg-surface">
                <div className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.src}
                    alt={photo.alt || "Foto studio"}
                    width={640}
                    height={480}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  {isCover && (
                    <span className="absolute left-2 top-2">
                      <BadgeApp intent="success" size="sm">
                        cover
                      </BadgeApp>
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 p-2">
                  <ButtonApp
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-9 px-2 text-[12px] text-ink"
                    disabled={isCover || cover.isPending}
                    onClick={() => cover.mutate(photo.id)}
                  >
                    {isCover ? "Cover aktif" : "Jadikan cover"}
                  </ButtonApp>
                  <ButtonApp
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-9 px-2 text-[12px] text-ink"
                    onClick={() => setConfirmId(photo.id)}
                  >
                    Hapus
                  </ButtonApp>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <AlertDialog open={confirmId !== null} onOpenChange={(open) => !open && setConfirmId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus foto ini?</AlertDialogTitle>
            <AlertDialogDescription>
              Foto dihapus permanen dari galeri dan penyimpanan. Tindakan ini tidak bisa dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (confirmId) remove.mutate(confirmId);
              }}
            >
              Ya, hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
