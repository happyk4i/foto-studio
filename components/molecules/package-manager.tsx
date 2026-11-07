"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { BadgeApp } from "@/components/atoms/badge-app";
import { ButtonApp } from "@/components/atoms/button-app";
import { InputApp } from "@/components/atoms/input-app";
import { Label } from "@/components/ui/label";
import { rupiah } from "@/lib/types";

export type PartnerPackage = {
  id: string;
  name: string;
  duration_minutes: number;
  price: number;
  includes: string[] | null;
  is_self_service: boolean;
  is_active: boolean;
};

async function call(url: string, method: string, body?: unknown) {
  const response = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = (await response.json()) as { error?: string; package?: PartnerPackage };
  if (!response.ok) throw new Error(data.error ?? "Aksi gagal.");
  return data;
}

export function PackageManager({ packages }: { packages: PartnerPackage[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const create = useMutation({
    mutationFn: (body: Record<string, unknown>) => call("/api/partner/packages", "POST", body),
    onSuccess: () => {
      toast.success("Paket ditambahkan.");
      setOpen(false);
      router.refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const toggle = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      call(`/api/partner/packages/${id}`, "PATCH", { isActive }),
    onSuccess: () => {
      toast.success("Status paket diperbarui.");
      router.refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: (id: string) => call(`/api/partner/packages/${id}`, "DELETE"),
    onSuccess: () => {
      toast.success("Paket dihapus.");
      router.refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  function onCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    create.mutate({
      name: String(form.get("name") ?? ""),
      durationMinutes: Number(form.get("durationMinutes")),
      price: Number(form.get("price")),
      includes: String(form.get("includes") ?? ""),
      isSelfService: form.get("isSelfService") === "on",
    });
  }

  return (
    <div>
      <ul className="space-y-3">
        {packages.map((p) => (
          <li
            key={p.id}
            className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[14.5px] font-bold text-ink">{p.name}</p>
                <BadgeApp intent={p.is_active ? "success" : "neutral"} size="sm">
                  {p.is_active ? "aktif" : "nonaktif"}
                </BadgeApp>
                {p.is_self_service && (
                  <BadgeApp intent="soft" size="sm">
                    self service
                  </BadgeApp>
                )}
              </div>
              <p className="mt-1 text-[12.5px] text-ink-soft">
                {p.duration_minutes} menit · {rupiah(p.price)}
                {p.includes && p.includes.length > 0 ? ` · ${p.includes.join(", ")}` : ""}
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              <ButtonApp
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => toggle.mutate({ id: p.id, isActive: !p.is_active })}
                disabled={toggle.isPending}
              >
                {p.is_active ? "Nonaktifkan" : "Aktifkan"}
              </ButtonApp>
              <ButtonApp
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => remove.mutate(p.id)}
                disabled={remove.isPending}
              >
                Hapus
              </ButtonApp>
            </div>
          </li>
        ))}
      </ul>

      {open ? (
        <form onSubmit={onCreate} className="mt-5 rounded-lg border border-line bg-surface p-5">
          <h2 className="text-[15px] font-bold text-ink">Paket baru</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="p-name">Nama paket</Label>
              <InputApp id="p-name" name="name" required placeholder="Sesi 3 jam" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="p-duration">Durasi (menit)</Label>
              <InputApp id="p-duration" name="durationMinutes" type="number" min={30} step={30} defaultValue={120} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="p-price">Harga (Rp)</Label>
              <InputApp id="p-price" name="price" type="number" min={0} step={5000} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="p-includes">Termasuk (pisahkan koma)</Label>
              <InputApp id="p-includes" name="includes" placeholder="Fotografer, 20 foto edit" />
            </div>
          </div>
          <label className="mt-4 flex items-center gap-2 text-[13px] text-ink">
            <input type="checkbox" name="isSelfService" className="size-4 accent-[var(--color-primary)]" />
            Tanpa fotografer (self service)
          </label>
          <div className="mt-5 flex gap-2">
            <ButtonApp type="submit" disabled={create.isPending}>
              {create.isPending ? "Menyimpan…" : "Tambah paket"}
            </ButtonApp>
            <ButtonApp type="button" variant="ghost" onClick={() => setOpen(false)}>
              Batal
            </ButtonApp>
          </div>
        </form>
      ) : (
        <ButtonApp type="button" variant="secondary" className="mt-5" onClick={() => setOpen(true)}>
          + Tambah paket
        </ButtonApp>
      )}
    </div>
  );
}
