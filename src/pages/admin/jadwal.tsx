import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useBlackouts, useBookings } from "@/hooks/use-admin";
import { addBlackout, deleteBlackout } from "@/lib/queries";
import { STATUS_INTENT, STATUS_LABEL } from "@/lib/types";
import { jam } from "@/lib/utils";

const TZ = "+07:00";

const dayLabel = (iso: string) =>
  new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long" }).format(
    new Date(iso),
  );

export function AdminJadwal() {
  const { data: bookings = [] } = useBookings();
  const { data: blackouts = [] } = useBlackouts();
  const queryClient = useQueryClient();
  const [date, setDate] = useState("");
  const [reason, setReason] = useState("");

  const days = useMemo(() => {
    const list: { date: string; items: typeof bookings; closed?: string }[] = [];
    const start = new Date();
    for (let i = 0; i < 14; i += 1) {
      const day = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const key = day.toISOString().slice(0, 10);
      const items = bookings
        .filter((b) => b.start_at.slice(0, 10) === key && b.status !== "cancelled")
        .sort((a, b) => a.start_at.localeCompare(b.start_at));
      const closed = blackouts.find((b) => (b.start_at as string).slice(0, 10) === key);
      list.push({ date: key, items, closed: closed?.reason ?? (closed ? "Tutup" : undefined) });
    }
    return list;
  }, [bookings, blackouts]);

  const mutation = useMutation({
    mutationFn: async () => {
      await addBlackout({
        startAt: new Date(`${date}T00:00:00${TZ}`).toISOString(),
        endAt: new Date(`${date}T23:59:59${TZ}`).toISOString(),
        reason: reason || "Tutup",
      });
    },
    onSuccess: async () => {
      toast.success("Tanggal diblokir.");
      setDate("");
      setReason("");
      await queryClient.invalidateQueries();
    },
    onError: () => toast.error("Gagal memblokir tanggal."),
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteBlackout(id),
    onSuccess: async () => {
      toast.success("Blokir dibuka.");
      await queryClient.invalidateQueries();
    },
  });

  return (
    <div>
      <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink">Jadwal</h1>
      <p className="mt-1 text-[14px] text-ink-soft">
        14 hari ke depan. Slot yang terisi di sini otomatis tidak bisa dipilih klien.
      </p>

      <div className="mt-5 rounded-lg border border-line bg-surface p-4">
        <p className="text-[12.5px] font-bold text-ink">Blokir tanggal (libur / maintenance)</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="min-h-10 rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[13.5px] text-ink"
          />
          <input
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Alasan (opsional)"
            className="min-h-10 flex-1 rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[13.5px] text-ink"
          />
          <Button
            size="sm"
            disabled={!date || mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            Blokir
          </Button>
        </div>

        {blackouts.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {blackouts.map((item) => (
              <li
                key={item.id as string}
                className="flex items-center gap-2 rounded-full border border-line bg-surface-muted/60 px-3 py-1 text-[12px] text-ink"
              >
                {(item.start_at as string).slice(0, 10)} · {(item.reason as string) ?? "Tutup"}
                <button
                  type="button"
                  aria-label="Buka blokir"
                  onClick={() => remove.mutate(item.id as string)}
                  className="text-ink-soft hover:text-error"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ul className="mt-5 space-y-2">
        {days.map((day) => (
          <li key={day.date} className="rounded-lg border border-line bg-surface p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[13.5px] font-bold capitalize text-ink">{dayLabel(`${day.date}T09:00:00${TZ}`)}</p>
              {day.closed ? (
                <Badge intent="danger" size="sm">
                  tutup{day.closed !== "Tutup" ? `: ${day.closed}` : ""}
                </Badge>
              ) : (
                <span className="text-[12px] text-ink-soft">{day.items.length} sesi</span>
              )}
            </div>

            {day.items.length > 0 && (
              <ul className="mt-2 space-y-1.5">
                {day.items.map((booking) => (
                  <li key={booking.id} className="flex flex-wrap items-center gap-2 text-[12.5px]">
                    <span className="font-semibold text-ink">
                      {jam(booking.start_at)}–{jam(booking.end_at)}
                    </span>
                    <span className="text-ink-soft">
                      {booking.customer_name} · {booking.service_slug}
                    </span>
                    <Badge intent={STATUS_INTENT[booking.status]} size="sm">
                      {STATUS_LABEL[booking.status]}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
