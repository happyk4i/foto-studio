"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ButtonApp } from "@/components/atoms/button-app";
import { InputApp } from "@/components/atoms/input-app";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { PartnerStudio } from "@/lib/queries/partner";

async function patchStudio(body: Record<string, unknown>) {
  const response = await fetch("/api/partner/studio", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await response.json()) as { error?: string };
  if (!response.ok) throw new Error(data.error ?? "Gagal menyimpan perubahan.");
  return data;
}

export function StudioSettingsForm({ studio }: { studio: PartnerStudio }) {
  const router = useRouter();
  const [status, setStatus] = useState<PartnerStudio["status"]>(studio.status);

  const mutation = useMutation({
    mutationFn: patchStudio,
    onSuccess: () => {
      toast.success("Perubahan studio tersimpan.");
      router.refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    mutation.mutate({
      name: String(form.get("name") ?? ""),
      city: String(form.get("city") ?? ""),
      description: String(form.get("description") ?? ""),
      priceFrom: Number(form.get("priceFrom")),
      status,
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="name">Nama studio</Label>
          <InputApp id="name" name="name" defaultValue={studio.name} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="city">Kota</Label>
          <InputApp id="city" name="city" defaultValue={studio.city} required />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="priceFrom">Harga mulai (Rp)</Label>
          <InputApp
            id="priceFrom"
            name="priceFrom"
            type="number"
            min={0}
            step={5000}
            defaultValue={studio.price_from}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label>Status tayang</Label>
          <Select value={status} onValueChange={(v) => setStatus(v as PartnerStudio["status"])}>
            <SelectTrigger className="min-h-11 w-full border-line bg-surface">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="published">Published — tampil di katalog</SelectItem>
              <SelectItem value="draft">Draft — disembunyikan</SelectItem>
              <SelectItem value="archived">Archived — ditutup</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="description">Deskripsi</Label>
        <Textarea
          id="description"
          name="description"
          defaultValue={studio.description ?? ""}
          rows={4}
          className="border-line bg-surface text-ink"
          placeholder="Ukuran ruangan, set yang tersedia, cahaya, fasilitas…"
        />
      </div>

      <div className="flex items-center gap-3">
        <ButtonApp type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Menyimpan…" : "Simpan perubahan"}
        </ButtonApp>
        <p className="text-[12.5px] text-ink-soft">
          Perubahan langsung tampil di halaman publik saat status <strong>published</strong>.
        </p>
      </div>
    </form>
  );
}
