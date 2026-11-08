import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSettings } from "@/hooks/use-settings";
import { getBookingStatus } from "@/lib/queries";
import { STATUS_INTENT, STATUS_LABEL } from "@/lib/types";
import { jam, rupiah, tanggal, waLink } from "@/lib/utils";

export function BookingStatusPage() {
  const { kode = "" } = useParams();
  const navigate = useNavigate();
  const { settings } = useSettings();
  const [input, setInput] = useState("");
  const code = kode === "cek" ? "" : kode.toUpperCase();

  const { data, isFetching, error } = useQuery({
    queryKey: ["booking-status", code],
    queryFn: () => getBookingStatus(code),
    enabled: Boolean(code),
  });

  return (
    <section className="section">
      <div className="wrap max-w-[680px]">
        <Badge intent="primary">Status booking</Badge>
        <h1 className="mt-3 font-serif text-[clamp(1.8rem,3.4vw,2.5rem)] font-normal leading-[1.1] text-ink">
          Cek status pengajuan
        </h1>
        <p className="mt-2 text-[14px] text-ink-soft">
          Masukkan kode booking yang Anda terima setelah mengisi form (contoh: MS-261108-A1B2C).
        </p>

        <form
          className="mt-5 flex flex-wrap gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const value = input.trim().toUpperCase();
            if (value) navigate(`/booking/${value}`);
          }}
        >
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="MS-…"
            aria-label="Kode booking"
            className="min-h-11 flex-1 rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[14px] uppercase text-ink"
          />
          <Button type="submit" size="md">
            Cek
          </Button>
        </form>

        {code && isFetching && (
          <p className="mt-5 rounded-[var(--radius-md)] border border-line bg-surface p-5 text-[13.5px] text-ink-soft">
            Mencari booking…
          </p>
        )}

        {code && !isFetching && (error || !data) && (
          <p className="mt-5 rounded-[var(--radius-md)] border border-dashed border-line bg-surface/60 p-5 text-[13.5px] text-ink-soft">
            Kode <strong>{code}</strong> tidak ditemukan. Periksa kembali atau hubungi WhatsApp kami.
          </p>
        )}

        {data && (
          <article className="mt-5 rounded-[var(--radius-lg)] border border-line bg-surface p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink-soft">Kode</p>
                <p className="text-[19px] font-extrabold tracking-[-0.02em] text-ink">{data.code}</p>
                <p className="text-[12.5px] text-ink-soft">atas nama {data.customer_name}</p>
              </div>
              <Badge intent={STATUS_INTENT[data.status]}>{STATUS_LABEL[data.status]}</Badge>
            </div>

            <dl className="mt-5 grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink-soft">
                  Datang pada
                </dt>
                <dd className="mt-1 text-[14px] font-semibold text-ink">
                  {tanggal(data.start_at)} · pukul {jam(data.start_at)} WIB
                </dd>
                <dd className="text-[12.5px] text-ink-soft">
                  Sesi berlangsung {jam(data.start_at)}–{jam(data.end_at)} WIB
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink-soft">Layanan</dt>
                <dd className="mt-1 text-[14px] capitalize text-ink">{data.service_slug}</dd>
              </div>
            </dl>

            <div className="mt-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink-soft">Rincian</p>
              <ul className="mt-2 divide-y divide-line text-[13.5px]">
                {data.items.map((item, index) => (
                  <li key={`${item.name}-${index}`} className="flex justify-between gap-3 py-2">
                    <span className="text-ink">
                      {item.name} {item.qty > 1 ? `×${item.qty}` : ""}
                    </span>
                    <span className="font-semibold text-ink">{rupiah(item.price * item.qty)}</span>
                  </li>
                ))}
                {data.discount_amount > 0 && (
                  <>
                    <li className="flex justify-between gap-3 py-2">
                      <span className="text-ink-soft">Subtotal</span>
                      <span className="text-ink">{rupiah(data.subtotal)}</span>
                    </li>
                    <li className="flex justify-between gap-3 py-2">
                      <span className="text-success">Diskon</span>
                      <span className="font-semibold text-success">−{rupiah(data.discount_amount)}</span>
                    </li>
                  </>
                )}
                <li className="flex justify-between gap-3 py-2">
                  <span className="text-ink-soft">Total</span>
                  <span className="font-extrabold text-ink">{rupiah(data.total_price)}</span>
                </li>
                <li className="flex justify-between gap-3 py-2">
                  <span className="text-ink-soft">Sudah dibayar</span>
                  <span className="font-semibold text-ink">{rupiah(data.paid)}</span>
                </li>
                <li className="flex justify-between gap-3 py-2">
                  <span className="text-ink-soft">Sisa</span>
                  <span className="font-semibold text-primary">
                    {rupiah(Math.max(0, data.total_price - data.paid))}
                  </span>
                </li>
              </ul>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <Button
                href={waLink(
                  settings.phone,
                  `Halo ${settings.name}, saya mau tanya booking ${data.code} (${tanggal(data.start_at)} ${jam(data.start_at)}).`,
                )}
                size="md"
              >
                Hubungi studio
              </Button>
              <Button to="/booking" variant="secondary" size="md">
                Buat booking baru
              </Button>
            </div>
          </article>
        )}
      </div>
    </section>
  );
}
