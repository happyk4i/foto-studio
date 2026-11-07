"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ButtonApp } from "@/components/atoms/button-app";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const STARS = [1, 2, 3, 4, 5];
const LABEL = ["Sangat kurang", "Kurang", "Cukup", "Bagus", "Sangat bagus"];

async function submitReview(input: { bookingId: string; rating: number; body: string }) {
  const response = await fetch("/api/reviews", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = (await response.json()) as { error?: string };
  if (!response.ok) throw new Error(data.error ?? "Gagal mengirim ulasan.");
  return data;
}

export function ReviewForm({ bookingId, studioName }: { bookingId: string; studioName: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState("");

  const mutation = useMutation({
    mutationFn: submitReview,
    onSuccess: () => {
      toast.success("Ulasan terkirim. Terima kasih!");
      setOpen(false);
      setBody("");
      router.refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <ButtonApp variant="secondary" size="sm">
          Beri ulasan
        </ButtonApp>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle>Bagaimana sesi di {studioName}?</DialogTitle>
          <DialogDescription>
            Ulasan membantu orang lain memilih studio. Hanya bisa ditulis sekali per booking.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-1.5">
          <Label>Rating</Label>
          <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating 1 sampai 5">
            {STARS.map((star) => (
              <button
                key={star}
                type="button"
                role="radio"
                aria-checked={rating === star}
                aria-label={`${star} dari 5 — ${LABEL[star - 1]}`}
                onClick={() => setRating(star)}
                className={`grid size-11 place-items-center rounded-lg text-[20px] transition-colors ${
                  star <= rating ? "text-warning" : "text-line"
                } hover:bg-surface-muted`}
              >
                ★
              </button>
            ))}
            <span className="ml-2 text-[12.5px] text-ink-soft">{LABEL[rating - 1]}</span>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="review-body">Ceritakan pengalamanmu (opsional)</Label>
          <Textarea
            id="review-body"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            rows={4}
            maxLength={1000}
            placeholder="Cahaya ruangan, fasilitas, kebersihan, dan pelayanan…"
            className="border-line bg-surface text-ink"
          />
        </div>

        <DialogFooter>
          <ButtonApp variant="ghost" type="button" onClick={() => setOpen(false)}>
            Nanti saja
          </ButtonApp>
          <ButtonApp
            type="button"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate({ bookingId, rating, body })}
          >
            {mutation.isPending ? "Mengirim…" : "Kirim ulasan"}
          </ButtonApp>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
