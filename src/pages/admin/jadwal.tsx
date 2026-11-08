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
const pad = (value: number) => String(value).padStart(2, "0");

/** Tanggal lokal (bukan UTC) — `toISOString()` menggeser satu hari untuk WIB. */
const keyOf = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** Senin sebagai awal minggu. */
const startOfWeek = (date: Date) => {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  copy.setDate(copy.getDate() - ((copy.getDay() + 6) % 7));
  return copy;
};

const addDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

const longDate = (date: Date) =>
  new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long" }).format(date);

const shortDate = (date: Date) =>
  new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short" }).format(date);

const weekLabel = (start: Date) => {
  const end = addDays(start, 6);
  const tail = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(end);
  return `${shortDate(start)} – ${tail}`;
};

export function AdminJadwal() {
  const { data: bookings = [] } = useBookings();
  const { data: blackouts = [] } = useBlackouts();
  const queryClient = useQueryClient();

  const today = keyOf(new Date());
  const [anchor, setAnchor] = useState(() => startOfWeek(new Date()));
  const [date, setDate] = useState("");
  const [reason, setReason] = useState("");

  const days = useMemo(() => {
    return Array.from({ length: 7 }, (_, index) => {
      const day = addDays(anchor, index);
      const key = keyOf(day);
      const items = bookings
        .filter(
          (booking) =>
            booking.status !== "cancelled" && keyOf(new Date(booking.start_at)) === key,
        )
        .sort((a, b) => a.start_at.localeCompare(b.start_at));
      const closed = blackouts.find(
        (blackout) => keyOf(new Date(blackout.start_at as string)) === key,
      );
      return {
        date: day,
        key,
        items,
        isToday: key === today,
        closed: closed ? ((closed.reason as string) ?? "Tutup") : undefined,
      };
    });
  }, [anchor, bookings, blackouts, today]);

  const weekSessions = days.reduce((total, day) => total + day.items.length, 0);

  const block = useMutation({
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
    <div className="max-w-[900px]">
      <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink">Jadwal</h1>
      <p className="mt-1 text-[14px] text-ink-soft">
        Jadwal sesi per minggu. Bisa digeser ke minggu mana pun, termasuk bulan depan — slot yang
        terisi di sini otomatis tidak bisa dipilih klien.
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-surface p-3">
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            aria-label="Minggu sebelumnya"
            onClick={() => setAnchor((current) => addDays(current, -7))}
          >
            ‹
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setAnchor(startOfWeek(new Date()))}
            disabled={keyOf(anchor) === keyOf(startOfWeek(new Date()))}
          >
            Minggu ini
          </Button>
          <Button
            size="sm"
            variant="secondary"
            aria-label="Minggu berikutnya"
            onClick={() => setAnchor((current) => addDays(current, 7))}
          >
            ›
          </Button>
          <p className="ml-1 text-[13.5px] font-bold capitalize text-ink">{weekLabel(anchor)}</p>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-[12.5px] text-ink-soft" htmlFor="lompat">
            Lompat ke
          </label>
          <input
            id="lompat"
            type="date"
            value={keyOf(anchor)}
            onChange={(event) => {
              const value = event.target.value;
              if (value) setAnchor(startOfWeek(new Date(`${value}T00:00:00${TZ}`)));
            }}
            className="min-h-10 rounded-[var(--radius-md)] border border-line bg-surface px-2 text-[13px] text-ink"
          />
          <span className="text-[12.5px] text-ink-soft">{weekSessions} sesi</span>
        </div>
      </div>

      <ul className="mt-3 space-y-2">
        {days.map((day) => (
          <li
            key={day.key}
            className={`rounded-lg border p-4 ${
              day.isToday ? "border-primary/45 bg-primary/[0.04]" : "border-line bg-surface"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[13.5px] font-bold capitalize text-ink">
                {longDate(day.date)}
                {day.isToday && (
                  <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-bold text-primary">
                    hari ini
                  </span>
                )}
              </p>
              {day.closed ? (
                <Badge intent="danger" size="sm">
                  tutup{day.closed !== "Tutup" ? `: ${day.closed}` : ""}
                </Badge>
              ) : (
                <span className="text-[12px] text-ink-soft">
                  {day.items.length === 0 ? "tidak ada sesi" : `${day.items.length} sesi`}
                </span>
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

      <div className="mt-6 rounded-lg border border-line bg-surface p-4">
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
          <Button size="sm" disabled={!date || block.isPending} onClick={() => block.mutate()}>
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
                {shortDate(new Date(item.start_at as string))} ·{" "}
                {(item.reason as string) ?? "Tutup"}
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
    </div>
  );
}
