"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { BadgeApp } from "@/components/atoms/badge-app";
import { ButtonApp } from "@/components/atoms/button-app";
import type { AdminStudio } from "@/lib/queries/admin";
import { rupiah } from "@/lib/types";

const INTENT = {
  published: "success",
  draft: "warning",
  archived: "neutral",
} as const;

async function patchStatus({ id, status }: { id: string; status: AdminStudio["status"] }) {
  const response = await fetch(`/api/admin/studios/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  const data = (await response.json()) as { error?: string };
  if (!response.ok) throw new Error(data.error ?? "Gagal mengubah status studio.");
}

export function AdminStudioTable({ studios }: { studios: AdminStudio[] }) {
  const router = useRouter();
  const mutation = useMutation({
    mutationFn: patchStatus,
    onSuccess: (_data, variables) => {
      toast.success(`Status studio menjadi ${variables.status}.`);
      router.refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <ul className="space-y-3">
      {studios.map((studio) => (
        <li key={studio.id} className="rounded-lg border border-line bg-surface p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[14.5px] font-bold text-ink">{studio.name}</p>
                <BadgeApp intent={INTENT[studio.status]} size="sm">
                  {studio.status}
                </BadgeApp>
                <span className="text-[12px] text-ink-soft">
                  {studio.rating_avg.toFixed(1).replace(".", ",")} · {studio.review_count} ulasan
                </span>
              </div>
              <p className="mt-1 text-[12.5px] text-ink-soft">
                {studio.city} · {rupiah(studio.price_from)} / sesi · owner:{" "}
                {studio.owner ?? "belum terhubung"}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap gap-2">
              <ButtonApp href={`/studio/${studio.slug}`} variant="ghost" size="sm">
                Lihat
              </ButtonApp>
              {studio.status !== "published" && (
                <ButtonApp
                  size="sm"
                  disabled={mutation.isPending}
                  onClick={() => mutation.mutate({ id: studio.id, status: "published" })}
                >
                  Terbitkan
                </ButtonApp>
              )}
              {studio.status === "published" && (
                <ButtonApp
                  size="sm"
                  variant="secondary"
                  disabled={mutation.isPending}
                  onClick={() => mutation.mutate({ id: studio.id, status: "draft" })}
                >
                  Turunkan ke draft
                </ButtonApp>
              )}
              {studio.status !== "archived" && (
                <ButtonApp
                  size="sm"
                  variant="ghost"
                  disabled={mutation.isPending}
                  onClick={() => mutation.mutate({ id: studio.id, status: "archived" })}
                >
                  Arsipkan
                </ButtonApp>
              )}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
