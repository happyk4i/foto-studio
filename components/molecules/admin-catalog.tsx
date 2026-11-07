"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { BadgeApp } from "@/components/atoms/badge-app";
import { ButtonApp } from "@/components/atoms/button-app";
import { InputApp } from "@/components/atoms/input-app";
import { Label } from "@/components/ui/label";
import type { AdminPackage, AdminStudio } from "@/lib/queries/admin";
import { rupiah } from "@/lib/types";

const STATUS_INTENT = { published: "success", draft: "warning", archived: "neutral" } as const;

async function call(url: string, method: string, body?: unknown) {
  const response = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = (await response.json()) as { error?: string };
  if (!response.ok) throw new Error(data.error ?? "Aksi gagal.");
}

export function AdminCatalog({
  studios,
  packages,
}: {
  studios: AdminStudio[];
  packages: AdminPackage[];
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<string | null>(null);
  const [addingFor, setAddingFor] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: ({ url, method, body }: { url: string; method: string; body?: unknown }) =>
      call(url, method, body),
    onSuccess: () => {
      toast.success("Katalog diperbarui.");
      router.refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <ul className="space-y-4">
      {studios.map((studio) => {
        const own = packages.filter((item) => item.studio_id === studio.id);
        return (
          <li key={studio.id} className="rounded-lg border border-line bg-surface p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[14.5px] font-bold text-ink">{studio.name}</span>
                  <BadgeApp intent={STATUS_INTENT[studio.status]} size="sm">
                    {studio.status}
                  </BadgeApp>
                  <span className="text-[12px] text-ink-soft">{studio.city}</span>
                </div>
                <p className="mt-1 text-[12.5px] text-ink-soft">
                  Mulai {rupiah(studio.price_from)} · {own.length} paket ·{" "}
                  {studio.rating_avg.toFixed(1).replace(".", ",")} ({studio.review_count})
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <ButtonApp href={`/studio/${studio.slug}`} variant="ghost" size="sm">
                  Lihat
                </ButtonApp>
                <ButtonApp
                  size="sm"
                  variant="secondary"
                  onClick={() => setEditing(editing === studio.id ? null : studio.id)}
                >
                  {editing === studio.id ? "Tutup" : "Ubah"}
                </ButtonApp>
                <ButtonApp
                  size="sm"
                  variant="ghost"
                  disabled={mutation.isPending}
                  onClick={() =>
                    mutation.mutate({
                      url: `/api/admin/studios/${studio.id}`,
                      method: "PATCH",
                      body: { status: studio.status === "published" ? "draft" : "published" },
                    })
                  }
                >
                  {studio.status === "published" ? "Turunkan" : "Terbitkan"}
                </ButtonApp>
              </div>
            </div>

            {editing === studio.id && (
              <form
                className="mt-4 grid gap-3 rounded-lg border border-line bg-surface-muted/40 p-4 sm:grid-cols-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  const form = new FormData(event.currentTarget);
                  mutation.mutate({
                    url: `/api/admin/studios/${studio.id}`,
                    method: "PATCH",
                    body: {
                      name: String(form.get("name") ?? ""),
                      city: String(form.get("city") ?? ""),
                      priceFrom: Number(form.get("priceFrom")),
                      description: String(form.get("description") ?? ""),
                    },
                  });
                  setEditing(null);
                }}
              >
                <div className="space-y-1.5">
                  <Label htmlFor={`name-${studio.id}`}>Nama</Label>
                  <InputApp id={`name-${studio.id}`} name="name" defaultValue={studio.name} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`city-${studio.id}`}>Kota</Label>
                  <InputApp id={`city-${studio.id}`} name="city" defaultValue={studio.city} />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor={`price-${studio.id}`}>Harga mulai (Rp)</Label>
                  <InputApp
                    id={`price-${studio.id}`}
                    name="priceFrom"
                    type="number"
                    min={0}
                    step={5000}
                    defaultValue={studio.price_from}
                  />
                </div>
                <div className="sm:col-span-2">
                  <ButtonApp type="submit" size="sm" disabled={mutation.isPending}>
                    Simpan perubahan
                  </ButtonApp>
                </div>
              </form>
            )}

            <details className="mt-3 rounded-lg border border-line">
              <summary className="cursor-pointer px-3 py-2 text-[12.5px] font-semibold text-ink">
                Paket ({own.length})
              </summary>
              <div className="border-t border-line p-3">
                <ul className="space-y-2">
                  {own.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded border border-line/70 p-2"
                    >
                      <div>
                        <p className="text-[13px] font-semibold text-ink">
                          {item.name}{" "}
                          {!item.is_active && (
                            <span className="text-[11px] font-bold uppercase text-warning">nonaktif</span>
                          )}
                        </p>
                        <p className="text-[12px] text-ink-soft">
                          {item.duration_minutes} menit · {rupiah(item.price)}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <ButtonApp
                          size="sm"
                          variant="ghost"
                          className="h-8 px-2 text-[12px] text-ink"
                          disabled={mutation.isPending}
                          onClick={() =>
                            mutation.mutate({
                              url: `/api/admin/packages/${item.id}`,
                              method: "PATCH",
                              body: { isActive: !item.is_active },
                            })
                          }
                        >
                          {item.is_active ? "Nonaktifkan" : "Aktifkan"}
                        </ButtonApp>
                        <ButtonApp
                          size="sm"
                          variant="ghost"
                          className="h-8 px-2 text-[12px] text-ink"
                          disabled={mutation.isPending}
                          onClick={() =>
                            mutation.mutate({
                              url: `/api/admin/packages/${item.id}`,
                              method: "DELETE",
                            })
                          }
                        >
                          Hapus
                        </ButtonApp>
                      </div>
                    </li>
                  ))}
                  {own.length === 0 && (
                    <li className="text-[12.5px] text-ink-soft">Belum ada paket.</li>
                  )}
                </ul>

                {addingFor === studio.id ? (
                  <form
                    className="mt-3 grid gap-2 rounded border border-line/70 p-3 sm:grid-cols-2"
                    onSubmit={(event) => {
                      event.preventDefault();
                      const form = new FormData(event.currentTarget);
                      mutation.mutate({
                        url: "/api/admin/packages",
                        method: "POST",
                        body: {
                          studioId: studio.id,
                          name: String(form.get("name") ?? ""),
                          durationMinutes: Number(form.get("duration")),
                          price: Number(form.get("price")),
                          includes: String(form.get("includes") ?? ""),
                        },
                      });
                      setAddingFor(null);
                    }}
                  >
                    <InputApp name="name" placeholder="Nama paket" required />
                    <InputApp name="duration" type="number" min={15} step={15} defaultValue={120} required />
                    <InputApp name="price" type="number" min={0} step={5000} placeholder="Harga" required />
                    <InputApp name="includes" placeholder="Termasuk (pisah koma)" />
                    <div className="flex gap-2 sm:col-span-2">
                      <ButtonApp type="submit" size="sm" disabled={mutation.isPending}>
                        Simpan paket
                      </ButtonApp>
                      <ButtonApp type="button" size="sm" variant="ghost" onClick={() => setAddingFor(null)}>
                        Batal
                      </ButtonApp>
                    </div>
                  </form>
                ) : (
                  <ButtonApp
                    type="button"
                    size="sm"
                    variant="secondary"
                    className="mt-3"
                    onClick={() => setAddingFor(studio.id)}
                  >
                    + Tambah paket
                  </ButtonApp>
                )}
              </div>
            </details>
          </li>
        );
      })}
    </ul>
  );
}
