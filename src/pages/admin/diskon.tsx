import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useBookings } from "@/hooks/use-admin";
import {
  adminDiscountCodes,
  createDiscountCode,
  deleteDiscountCode,
  setDiscountCodeActive,
} from "@/lib/queries";
import { rupiah, tanggalSingkat } from "@/lib/utils";

export function AdminDiskon() {
  const { data: codes = [] } = useQuery({ queryKey: ["admin", "discounts"], queryFn: adminDiscountCodes });
  const { data: bookings = [] } = useBookings();
  const queryClient = useQueryClient();

  const [code, setCode] = useState("");
  const [kind, setKind] = useState<"percent" | "amount">("percent");
  const [value, setValue] = useState("");
  const [minSpend, setMinSpend] = useState("");
  const [maxUses, setMaxUses] = useState("");
  const [expiresOn, setExpiresOn] = useState("");

  const used = (target: string) =>
    bookings.filter((booking) => booking.discount_code === target && booking.status !== "cancelled")
      .length;

  const create = useMutation({
    mutationFn: () =>
      createDiscountCode({
        code,
        kind,
        value: Number(value),
        minSpend: Number(minSpend || 0),
        maxUses: maxUses ? Number(maxUses) : null,
        expiresOn: expiresOn || null,
      }),
    onSuccess: async () => {
      toast.success("Kode diskon dibuat.");
      setCode("");
      setValue("");
      setMinSpend("");
      setMaxUses("");
      setExpiresOn("");
      await queryClient.invalidateQueries({ queryKey: ["admin", "discounts"] });
    },
    onError: (error: Error) =>
      toast.error(
        error.message.includes("duplicate key")
          ? "Kode itu sudah ada."
          : `Gagal membuat kode: ${error.message}`,
      ),
  });

  const toggle = useMutation({
    mutationFn: ({ target, active }: { target: string; active: boolean }) =>
      setDiscountCodeActive(target, active),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin", "discounts"] });
    },
    onError: () => toast.error("Gagal mengubah status kode."),
  });

  const remove = useMutation({
    mutationFn: (target: string) => deleteDiscountCode(target),
    onSuccess: async () => {
      toast.success("Kode dihapus.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "discounts"] });
    },
    onError: () => toast.error("Gagal menghapus kode."),
  });

  return (
    <div className="max-w-[900px]">
      <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink">Kode diskon</h1>
      <p className="mt-1 text-[14px] text-ink-soft">
        Klien memasukkan kode ini di form booking. Potongan dihitung sistem, bukan diketik manual.
      </p>

      <div className="mt-5 rounded-lg border border-line bg-surface p-4">
        <p className="text-[12.5px] font-bold text-ink">Buat kode baru</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <label className="block">
            <span className="text-[12px] text-ink-soft">Kode</span>
            <input
              value={code}
              onChange={(event) => setCode(event.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ""))}
              placeholder="MUTU10"
              maxLength={20}
              className="mt-1 min-h-10 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 font-mono text-[13px] uppercase tracking-[0.08em] text-ink"
            />
          </label>
          <label className="block">
            <span className="text-[12px] text-ink-soft">Jenis potongan</span>
            <select
              value={kind}
              onChange={(event) => setKind(event.target.value as "percent" | "amount")}
              className="mt-1 min-h-10 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[13.5px] text-ink"
            >
              <option value="percent">Persen (%)</option>
              <option value="amount">Nominal (Rp)</option>
            </select>
          </label>
          <label className="block">
            <span className="text-[12px] text-ink-soft">{kind === "percent" ? "Besar (%)" : "Besar (Rp)"}</span>
            <input
              value={value}
              onChange={(event) => setValue(event.target.value.replace(/\D/g, ""))}
              inputMode="numeric"
              placeholder={kind === "percent" ? "10" : "50000"}
              className="mt-1 min-h-10 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[13.5px] text-ink"
            />
          </label>
          <label className="block">
            <span className="text-[12px] text-ink-soft">Minimal transaksi (Rp, opsional)</span>
            <input
              value={minSpend}
              onChange={(event) => setMinSpend(event.target.value.replace(/\D/g, ""))}
              inputMode="numeric"
              placeholder="0"
              className="mt-1 min-h-10 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[13.5px] text-ink"
            />
          </label>
          <label className="block">
            <span className="text-[12px] text-ink-soft">Batas pemakaian (opsional)</span>
            <input
              value={maxUses}
              onChange={(event) => setMaxUses(event.target.value.replace(/\D/g, ""))}
              inputMode="numeric"
              placeholder="tanpa batas"
              className="mt-1 min-h-10 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[13.5px] text-ink"
            />
          </label>
          <label className="block">
            <span className="text-[12px] text-ink-soft">Berlaku sampai (opsional)</span>
            <input
              type="date"
              value={expiresOn}
              onChange={(event) => setExpiresOn(event.target.value)}
              className="mt-1 min-h-10 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[13.5px] text-ink"
            />
          </label>
        </div>
        <Button
          size="sm"
          className="mt-3"
          disabled={code.length < 3 || !value || create.isPending}
          onClick={() => create.mutate()}
        >
          {create.isPending ? "Menyimpan…" : "Buat kode"}
        </Button>
      </div>

      {codes.length === 0 ? (
        <p className="mt-4 rounded-lg border border-dashed border-line bg-surface/60 p-6 text-[13.5px] text-ink-soft">
          Belum ada kode diskon.
        </p>
      ) : (
        <ul className="mt-4 space-y-2">
          {codes.map((item) => {
            const expiryPassed = item.expires_on ? item.expires_on < new Date().toISOString().slice(0, 10) : false;
            return (
              <li
                key={item.code}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-surface p-3"
              >
                <div>
                  <p className="font-mono text-[14px] font-bold tracking-[0.06em] text-ink">{item.code}</p>
                  <p className="text-[12.5px] text-ink-soft">
                    {item.kind === "percent" ? `${item.value}%` : rupiah(item.value)}
                    {item.min_spend > 0 ? ` · min ${rupiah(item.min_spend)}` : ""}
                    {item.max_uses ? ` · dipakai ${used(item.code)}/${item.max_uses}` : ` · dipakai ${used(item.code)}`}
                    {item.expires_on ? ` · s/d ${tanggalSingkat(item.expires_on)}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {!item.is_active ? (
                    <Badge intent="soft" size="sm">nonaktif</Badge>
                  ) : expiryPassed ? (
                    <Badge intent="warning" size="sm">kedaluwarsa</Badge>
                  ) : (
                    <Badge intent="success" size="sm">aktif</Badge>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => toggle.mutate({ target: item.code, active: !item.is_active })}
                  >
                    {item.is_active ? "Nonaktifkan" : "Aktifkan"}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      if (window.confirm(`Hapus kode ${item.code}?`)) remove.mutate(item.code);
                    }}
                  >
                    Hapus
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
