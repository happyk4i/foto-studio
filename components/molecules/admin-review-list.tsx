"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { BadgeApp } from "@/components/atoms/badge-app";
import { ButtonApp } from "@/components/atoms/button-app";
import type { AdminReview } from "@/lib/queries/admin";

async function patchPublished({ id, isPublished }: { id: string; isPublished: boolean }) {
  const response = await fetch(`/api/admin/reviews/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ isPublished }),
  });
  const data = (await response.json()) as { error?: string };
  if (!response.ok) throw new Error(data.error ?? "Gagal mengubah visibilitas ulasan.");
}

const fmt = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" });

export function AdminReviewList({ reviews }: { reviews: AdminReview[] }) {
  const router = useRouter();
  const mutation = useMutation({
    mutationFn: patchPublished,
    onSuccess: (_data, variables) => {
      toast.success(variables.isPublished ? "Ulasan ditampilkan kembali." : "Ulasan disembunyikan.");
      router.refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  if (reviews.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-line bg-surface/60 p-6 text-[13.5px] text-ink-soft">
        Belum ada ulasan masuk.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {reviews.map((review) => (
        <li key={review.id} className="rounded-lg border border-line bg-surface p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[13.5px] font-bold text-ink">{review.author ?? "Tanpa nama"}</span>
                <span className="text-[13px] tracking-[0.08em] text-warning" aria-hidden="true">
                  {"★".repeat(review.rating)}
                  <span className="text-line">{"★".repeat(5 - review.rating)}</span>
                </span>
                <span className="sr-only">{review.rating} dari 5 bintang</span>
                <BadgeApp intent={review.is_published ? "success" : "warning"} size="sm">
                  {review.is_published ? "tampil" : "disembunyikan"}
                </BadgeApp>
              </div>
              <p className="mt-1 text-[12px] text-ink-soft">
                {review.studio ?? "Studio"} · {fmt.format(new Date(review.created_at))}
              </p>
              {review.body && (
                <p className="mt-2 text-[13.5px] leading-relaxed text-ink-soft">{review.body}</p>
              )}
            </div>

            <div className="flex shrink-0 gap-2">
              <ButtonApp
                size="sm"
                variant={review.is_published ? "ghost" : "secondary"}
                disabled={mutation.isPending}
                onClick={() => mutation.mutate({ id: review.id, isPublished: !review.is_published })}
              >
                {review.is_published ? "Sembunyikan" : "Tampilkan"}
              </ButtonApp>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
