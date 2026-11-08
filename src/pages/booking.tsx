import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSettings } from "@/hooks/use-settings";
import {
  checkDiscount,
  createBooking,
  getAddons,
  getBusySlots,
  getPackages,
  getServices,
  type BusySlot,
} from "@/lib/queries";
import type { Addon, Package } from "@/lib/types";
import { rupiah, tanggalSingkat, waLink } from "@/lib/utils";

const TZ = "+07:00";
const DAY_NAME = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

function toMinutes(hhmm: string) {
  const [h, m] = hhmm.split(".").map(Number);
  return h * 60 + m;
}

function overlaps(aStart: number, aEnd: number, bStart: number, bEnd: number) {
  return aStart < bEnd && bStart < aEnd;
}

export function BookingPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { settings } = useSettings();

  const { data: services = [] } = useQuery({ queryKey: ["services"], queryFn: getServices });
  const { data: packages = [] } = useQuery({ queryKey: ["packages"], queryFn: getPackages });
  const { data: addons = [] } = useQuery({ queryKey: ["addons"], queryFn: getAddons });

  const paramPaket = params.get("paket");
  const paramLayanan = params.get("layanan");

  const [serviceSlug, setServiceSlug] = useState(paramLayanan ?? "");
  const [packageId, setPackageId] = useState(paramPaket ?? "");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [qty, setQty] = useState<Record<string, number>>({});
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [codeInput, setCodeInput] = useState("");
  const [applied, setApplied] = useState<{ code: string; amount: number; kind: string; value: number } | null>(null);
  const [codeError, setCodeError] = useState("");
  const [codeBusy, setCodeBusy] = useState(false);
  const queryClient = useQueryClient();

  const selectedPackage: Package | undefined = packages.find((item) => item.id === packageId);

  const firstPackageOf = (slug: string) =>
    packages.find((item) => item.is_active && item.service_slug === slug)?.id ?? "";

  function pickService(slug: string) {
    setServiceSlug(slug);
    setPackageId(firstPackageOf(slug));
    setTime("");
  }

  // Tautan ?paket= / ?layanan= baru bisa diterapkan setelah katalog termuat.
  useEffect(() => {
    if (packages.length === 0) return;

    if (paramPaket) {
      const target = packages.find((item) => item.id === paramPaket);
      if (target) {
        setServiceSlug(target.service_slug);
        setPackageId(target.id);
        return;
      }
    }

    const slug = serviceSlug || paramLayanan || services[0]?.slug || "";
    if (!serviceSlug && slug) {
      pickService(slug);
      return;
    }
    if (!packageId && slug) setPackageId(firstPackageOf(slug));
  }, [packages, services, paramPaket, paramLayanan, serviceSlug, packageId]);

  const { data: busy = [] } = useQuery<BusySlot[]>({
    queryKey: ["busy", date],
    queryFn: () =>
      getBusySlots(`${date}T00:00:00${TZ}`, `${date}T23:59:59${TZ}`),
    enabled: Boolean(date),
  });

  const dayHours = useMemo(() => {
    if (!date) return null;
    const weekday = DAY_NAME[new Date(`${date}T09:00:00${TZ}`).getDay()];
    return settings.hours.find((row) => row.day === weekday) ?? null;
  }, [date, settings.hours]);

  const activeAddons = addons.filter((addon) => addon.is_active);

  const slots = useMemo(() => {
    if (!date || !selectedPackage || !dayHours || dayHours.closed) return [];

    const open = toMinutes(dayHours.open);
    const close = toMinutes(dayHours.close);
    const duration = selectedPackage.duration_minutes;
    const now = new Date();
    const list: { label: string; value: string; disabled: boolean; reason?: string }[] = [];

    for (let start = open; start + duration <= close; start += 30) {
      const end = start + duration;
      const hh = String(Math.floor(start / 60)).padStart(2, "0");
      const mm = String(start % 60).padStart(2, "0");
      const label = `${hh}.${mm}`;

      const slotDate = new Date(`${date}T${hh}:${mm}:00${TZ}`);
      if (slotDate.getTime() < now.getTime()) {
        list.push({ label, value: label, disabled: true, reason: "sudah lewat" });
        continue;
      }

      const blocked = busy.find((item) => {
        const bStart = new Date(item.start_at);
        const bEnd = new Date(item.end_at);
        const bStartMin = bStart.getHours() * 60 + bStart.getMinutes();
        const bEndMin = bStartMin + Math.round((bEnd.getTime() - bStart.getTime()) / 60000);
        return overlaps(start, end, bStartMin, bEndMin);
      });

      list.push({
        label,
        value: label,
        disabled: Boolean(blocked),
        reason: blocked?.kind === "blackout" ? blocked.label : blocked ? "terisi" : undefined,
      });
    }

    return list;
  }, [date, selectedPackage, dayHours, busy]);

  const addonTotal = activeAddons.reduce((sum, addon) => sum + addon.price * (qty[addon.id] ?? 0), 0);
  const subtotal = (selectedPackage?.price ?? 0) + addonTotal;
  const discount = applied?.amount ?? 0;
  const total = Math.max(0, subtotal - discount);

  // Kalau isi pesanan berubah, kode perlu dicek ulang (minimal belanja bisa tak terpenuhi).
  useEffect(() => {
    setApplied(null);
    setCodeError("");
  }, [subtotal]);

  async function applyCode() {
    if (!codeInput.trim()) return;
    setCodeBusy(true);
    setCodeError("");
    try {
      const result = await checkDiscount(codeInput, subtotal);
      setApplied(result);
      setCodeInput(result.code);
    } catch (error) {
      setApplied(null);
      setCodeError(error instanceof Error ? error.message : "Kode diskon tidak berlaku.");
    } finally {
      setCodeBusy(false);
    }
  }

  const mutation = useMutation({
    mutationFn: createBooking,
    onSuccess: (booking) => {
      toast.success(`Booking terkirim. Kode Anda ${booking.code}`);
      navigate(`/booking/${booking.code}`);
    },
    onError: (error: Error) => {
      const taken =
        error.message.includes("SLOT_TERISI") || error.message.includes("bookings_no_overlap");
      toast.error(
        taken
          ? "Slot itu baru saja terisi orang lain. Pilih jam lain, ya."
          : error.message.replace(/^.*?\":\s*/, "") || "Gagal mengirim booking.",
      );
      if (taken) void queryClient.invalidateQueries({ queryKey: ["busy", date] });
    },
  });

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedPackage || !date || !time) {
      toast.error("Pilih paket, tanggal, dan jam dulu.");
      return;
    }

    const startAt = new Date(`${date}T${time.replace(".", ":")}:00${TZ}`);
    const endAt = new Date(startAt.getTime() + selectedPackage.duration_minutes * 60000);

    const items = [
      { name: selectedPackage.name, price: selectedPackage.price, qty: 1 },
      ...activeAddons
        .filter((addon) => (qty[addon.id] ?? 0) > 0)
        .map((addon) => ({ name: addon.name, price: addon.price, qty: qty[addon.id] })),
    ];

    mutation.mutate({
      customerName: name,
      customerPhone: phone,
      serviceSlug: selectedPackage.service_slug,
      packageId: selectedPackage.id,
      items,
      startAt: startAt.toISOString(),
      endAt: endAt.toISOString(),
      totalPrice: subtotal,
      discountCode: applied?.code ?? null,
      notes,
    });
  }

  const today = new Date().toISOString().slice(0, 10);

  return (
    <section className="section">
      <div className="wrap grid gap-8 lg:grid-cols-[1fr_380px] lg:gap-12">
        <form onSubmit={onSubmit} className="order-2 lg:order-1">
          <Badge intent="primary">Booking</Badge>
          <h1 className="mt-3 font-serif text-[clamp(1.9rem,3.6vw,2.6rem)] font-normal leading-[1.1] text-ink">
            Ajukan jadwal sesi
          </h1>
          <p className="mt-2 max-w-[54ch] text-[14px] leading-relaxed text-ink-soft">
            Isi data di bawah. Slot yang sudah terisi otomatis tidak bisa dipilih. Kami konfirmasi
            lewat WhatsApp.
          </p>

          <fieldset className="mt-7">
            <legend className="text-[12.5px] font-bold text-ink">1. Layanan</legend>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {services.map((service) => (
                <button
                  key={service.slug}
                  type="button"
                  aria-pressed={serviceSlug === service.slug}
                  onClick={() => pickService(service.slug)}
                  className={`min-h-10 rounded-full border px-3.5 text-[13px] font-semibold ${
                    serviceSlug === service.slug
                      ? "border-primary bg-primary/12 text-primary"
                      : "border-line bg-surface text-ink-soft hover:text-ink"
                  }`}
                >
                  {service.name}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-6">
            <legend className="text-[12.5px] font-bold text-ink">2. Paket</legend>
            <div className="mt-2 grid gap-2">
              {packages
                .filter((item) => item.is_active && item.service_slug === serviceSlug)
                .map((item) => (
                  <label
                    key={item.id}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-[var(--radius-md)] border p-3.5 ${
                      packageId === item.id ? "border-primary bg-primary/6" : "border-line bg-surface"
                    }`}
                  >
                    <span>
                      <span className="block text-[14px] font-bold text-ink">{item.name}</span>
                      <span className="block text-[12.5px] text-ink-soft">
                        {item.duration_minutes} menit · {rupiah(item.price)}
                      </span>
                    </span>
                    <input
                      type="radio"
                      name="paket"
                      value={item.id}
                      checked={packageId === item.id}
                      onChange={() => {
                        setPackageId(item.id);
                        setTime("");
                      }}
                      className="size-4 accent-[var(--color-primary)]"
                    />
                  </label>
                ))}
            </div>
          </fieldset>

          <fieldset className="mt-6">
            <legend className="text-[12.5px] font-bold text-ink">3. Jadwal: tanggal & jam datang</legend>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-[12px] text-ink-soft">Tanggal</span>
                <input
                  type="date"
                  min={today}
                  value={date}
                  onChange={(event) => {
                    setDate(event.target.value);
                    setTime("");
                  }}
                  required
                  className="mt-1 min-h-11 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[14px] text-ink"
                />
              </label>
              <div className="text-[12px] text-ink-soft sm:pt-6">
                {date && dayHours ? (
                  dayHours.closed ? (
                    <span className="font-semibold text-error">Studio tutup di hari itu.</span>
                  ) : (
                    <span>Jam buka {dayHours.open}–{dayHours.close}</span>
                  )
                ) : (
                  <span>Pilih tanggal untuk melihat jam tersedia.</span>
                )}
              </div>
            </div>

            {date && !dayHours?.closed && (
              <div className="mt-3">
                <span className="text-[12px] text-ink-soft">Jam datang</span>
                {time && selectedPackage && (
                  <span className="ml-2 text-[12px] text-ink-soft">
                    · sesi {time}–{(() => {
                      const [h, m] = time.split(".").map(Number);
                      const end = h * 60 + m + selectedPackage.duration_minutes;
                      return `${String(Math.floor(end / 60)).padStart(2, "0")}.${String(end % 60).padStart(2, "0")}`;
                    })()} WIB
                  </span>
                )}
                {!selectedPackage ? (
                  <p className="mt-1 text-[13px] text-ink-soft">Pilih paket dulu untuk melihat slot.</p>
                ) : slots.length === 0 ? (
                  <p className="mt-1 text-[13px] text-error">
                    Tidak ada slot yang cukup untuk durasi paket ini di hari tersebut.
                  </p>
                ) : (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {slots.map((slot) => (
                      <button
                        key={slot.value}
                        type="button"
                        disabled={slot.disabled}
                        aria-pressed={time === slot.value}
                        title={slot.reason}
                        onClick={() => setTime(slot.value)}
                        className={`min-h-10 rounded-full border px-3 text-[12.5px] font-semibold ${
                          time === slot.value
                            ? "border-primary bg-primary text-on-primary"
                            : slot.disabled
                              ? "cursor-not-allowed border-line bg-surface-muted text-ink-soft/50 line-through"
                              : "border-line bg-surface text-ink hover:border-primary/50"
                        }`}
                      >
                        {slot.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </fieldset>

          {activeAddons.length > 0 && (
            <fieldset className="mt-6">
              <legend className="text-[12.5px] font-bold text-ink">4. Tambahan (opsional)</legend>
              <div className="mt-2 space-y-2">
                {activeAddons.map((addon: Addon) => (
                  <div
                    key={addon.id}
                    className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-line bg-surface p-3"
                  >
                    <div>
                      <p className="text-[13.5px] font-semibold text-ink">{addon.name}</p>
                      <p className="text-[12px] text-ink-soft">
                        {rupiah(addon.price)} / {addon.unit}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={`Kurangi ${addon.name}`}
                        onClick={() =>
                          setQty((prev) => ({ ...prev, [addon.id]: Math.max(0, (prev[addon.id] ?? 0) - 1) }))
                        }
                        className="grid size-9 place-items-center rounded-full border border-line text-ink"
                      >
                        −
                      </button>
                      <span className="w-6 text-center text-[13px] font-bold text-ink">
                        {qty[addon.id] ?? 0}
                      </span>
                      <button
                        type="button"
                        aria-label={`Tambah ${addon.name}`}
                        onClick={() => setQty((prev) => ({ ...prev, [addon.id]: (prev[addon.id] ?? 0) + 1 }))}
                        className="grid size-9 place-items-center rounded-full border border-line text-ink"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </fieldset>
          )}

          <fieldset className="mt-6">
            <legend className="text-[12.5px] font-bold text-ink">5. Data Anda</legend>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-[12px] text-ink-soft">Nama</span>
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                  minLength={2}
                  className="mt-1 min-h-11 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[14px] text-ink"
                />
              </label>
              <label className="block">
                <span className="text-[12px] text-ink-soft">Nomor WhatsApp</span>
                <input
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  required
                  minLength={8}
                  maxLength={20}
                  pattern="[0-9+\-() ]{8,20}"
                  title="Nomor 8–20 digit, boleh +, -, spasi"
                  placeholder="08xxxxxxxxxx"
                  inputMode="tel"
                  className="mt-1 min-h-11 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[14px] text-ink"
                />
              </label>
            </div>
            <label className="mt-3 block">
              <span className="text-[12px] text-ink-soft">Catatan (opsional)</span>
              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                rows={3}
                maxLength={500}
                placeholder="Konsep, jumlah orang, kebutuhan khusus…"
                className="mt-1 w-full rounded-[var(--radius-md)] border border-line bg-surface p-3 text-[14px] text-ink"
              />
            </label>
          </fieldset>
        </form>

        <aside className="order-1 lg:order-2 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-[var(--radius-lg)] border border-line bg-surface p-5 shadow-[0_8px_24px_rgba(0,48,95,0.10)]">
            <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink-soft">Ringkasan</p>
            <dl className="mt-3 space-y-2 text-[13.5px]">
              <div className="flex justify-between gap-3">
                <dt className="text-ink-soft">Layanan</dt>
                <dd className="font-semibold text-ink">
                  {services.find((s) => s.slug === serviceSlug)?.name ?? "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-soft">Paket</dt>
                <dd className="text-right font-semibold text-ink">{selectedPackage?.name ?? "—"}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-soft">Jam datang</dt>
                <dd className="text-right font-semibold text-ink">
                  {date ? `${tanggalSingkat(date)} · ${time || "—"}` : "—"}
                </dd>
              </div>
              {activeAddons
                .filter((addon) => (qty[addon.id] ?? 0) > 0)
                .map((addon) => (
                  <div key={addon.id} className="flex justify-between gap-3">
                    <dt className="text-ink-soft">
                      {addon.name} ×{qty[addon.id]}
                    </dt>
                    <dd className="font-semibold text-ink">{rupiah(addon.price * qty[addon.id])}</dd>
                  </div>
                ))}
            </dl>

            <div className="mt-4 border-t border-line pt-3">
              <label className="block">
                <span className="text-[12px] text-ink-soft">Punya kode diskon?</span>
                <div className="mt-1 flex gap-2">
                  <input
                    value={codeInput}
                    onChange={(event) => {
                      setCodeInput(event.target.value.toUpperCase());
                      setCodeError("");
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        void applyCode();
                      }
                    }}
                    placeholder="mis. MUTU10"
                    maxLength={20}
                    disabled={Boolean(applied)}
                    className="min-h-10 flex-1 rounded-[var(--radius-md)] border border-line bg-surface px-3 font-mono text-[13px] uppercase tracking-[0.08em] text-ink disabled:bg-surface-muted/60"
                  />
                  {applied ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setApplied(null);
                        setCodeInput("");
                      }}
                    >
                      Hapus
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      disabled={codeBusy || !codeInput.trim()}
                      onClick={() => void applyCode()}
                    >
                      {codeBusy ? "Cek…" : "Pakai"}
                    </Button>
                  )}
                </div>
                {codeError && <p className="mt-1 text-[11.5px] text-error">{codeError}</p>}
                {applied && (
                  <p className="mt-1 text-[11.5px] font-semibold text-success">
                    Kode {applied.code} dipakai: −{rupiah(applied.amount)}
                  </p>
                )}
              </label>

              <dl className="mt-3 space-y-1.5 text-[12.5px]">
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-soft">Subtotal</dt>
                  <dd className="text-ink">{rupiah(subtotal)}</dd>
                </div>
                {applied && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-soft">Diskon ({applied.code})</dt>
                    <dd className="text-success">−{rupiah(applied.amount)}</dd>
                  </div>
                )}
              </dl>

              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-[12.5px] text-ink-soft">Total perkiraan</span>
                <span className="text-[20px] font-extrabold tracking-[-0.02em] text-primary">
                  {rupiah(total)}
                </span>
              </div>
              <p className="mt-1 text-[11.5px] text-ink-soft">
                DP dan metode pembayaran disepakati lewat WhatsApp.
              </p>
            </div>

            <Button
              type="button"
              block
              size="lg"
              className="mt-4"
              disabled={mutation.isPending || !selectedPackage || !date || !time || !name || !phone}
              onClick={() => {
                const form = document.querySelector("form");
                form?.requestSubmit();
              }}
            >
              {mutation.isPending ? "Mengirim…" : "Kirim pengajuan"}
            </Button>

            <Button
              href={waLink(settings.phone, `Halo ${settings.name}, saya ingin bertanya soal booking.`)}
              variant="ghost"
              size="sm"
              block
              className="mt-2"
            >
              Tanya dulu lewat WhatsApp
            </Button>
          </div>

          <p className="mt-3 text-center text-[12px] text-ink-soft">
            Sudah pernah booking?{" "}
            <Link to="/booking/cek" className="font-semibold text-primary">
              Cek status
            </Link>
          </p>
        </aside>
      </div>
    </section>
  );
}
