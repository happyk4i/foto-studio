"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ButtonApp } from "@/components/atoms/button-app";
import { InputApp } from "@/components/atoms/input-app";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { rupiah } from "@/lib/types";

type Props = {
  bookingId: string;
  bookingCode: string;
  remaining: number;
};

const METHODS = [
  { value: "transfer", label: "Transfer bank" },
  { value: "qris", label: "QRIS" },
  { value: "tunai", label: "Tunai" },
  { value: "edc", label: "Kartu / EDC" },
];

async function postPayment(input: {
  bookingId: string;
  amount: number;
  method: string;
  paidAt: string;
  note: string;
}) {
  const response = await fetch("/api/admin/payments", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = (await response.json()) as { error?: string };
  if (!response.ok) throw new Error(data.error ?? "Gagal mencatat pembayaran.");
}

export function AdminPaymentForm({ bookingId, bookingCode, remaining }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [method, setMethod] = useState("transfer");
  const [amount, setAmount] = useState(String(remaining));
  const [paidAt, setPaidAt] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");

  const mutation = useMutation({
    mutationFn: postPayment,
    onSuccess: () => {
      toast.success("Pembayaran tercatat.");
      setOpen(false);
      setNote("");
      router.refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  if (remaining <= 0) {
    return (
      <span className="text-[12px] font-semibold text-success">lunas</span>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <ButtonApp size="sm" variant="secondary">
          Catat bayar
        </ButtonApp>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle>Catat pembayaran</DialogTitle>
          <DialogDescription>
            {bookingCode} · sisa tagihan <strong>{rupiah(remaining)}</strong>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="pay-amount">Nominal (Rp)</Label>
            <InputApp
              id="pay-amount"
              type="number"
              min={1}
              max={remaining}
              step={1000}
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />
            <p className="text-[12px] text-ink-soft">
              Maksimal {rupiah(remaining)} — kelebihan bayar ditolak database.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Metode</Label>
              <Select value={method} onValueChange={setMethod}>
                <SelectTrigger className="min-h-11 w-full border-line bg-surface">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {METHODS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pay-date">Tanggal bayar</Label>
              <InputApp
                id="pay-date"
                type="date"
                value={paidAt}
                onChange={(event) => setPaidAt(event.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pay-note">Catatan (opsional)</Label>
            <InputApp
              id="pay-note"
              placeholder="DP 50%, transfer BCA, dsb."
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <ButtonApp variant="ghost" type="button" onClick={() => setOpen(false)}>
            Batal
          </ButtonApp>
          <ButtonApp
            type="button"
            disabled={mutation.isPending}
            onClick={() =>
              mutation.mutate({
                bookingId,
                amount: Number(amount),
                method,
                paidAt: new Date(`${paidAt}T09:00:00`).toISOString(),
                note,
              })
            }
          >
            {mutation.isPending ? "Menyimpan…" : "Simpan pembayaran"}
          </ButtonApp>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
