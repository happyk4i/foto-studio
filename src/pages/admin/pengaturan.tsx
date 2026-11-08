import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useSettings } from "@/hooks/use-settings";
import { saveSettings } from "@/lib/queries";
import { supabase } from "@/lib/supabase";
import type { StudioSettings } from "@/lib/defaults";

export function AdminPengaturan() {
  const { settings, loading } = useSettings();
  const queryClient = useQueryClient();
  const [form, setForm] = useState<StudioSettings>(settings);
  const [password, setPassword] = useState("");

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const save = useMutation({
    mutationFn: () =>
      saveSettings({
        name: form.name,
        tagline: form.tagline,
        city: form.city,
        address: form.address,
        phone: form.phone,
        instagram: form.instagram,
      }),
    onSuccess: async () => {
      toast.success("Pengaturan disimpan.");
      await queryClient.invalidateQueries({ queryKey: ["settings"] });
    },
    onError: () => toast.error("Gagal menyimpan pengaturan."),
  });

  async function changePassword() {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      toast.error(error.message);
      return;
    }
    setPassword("");
    toast.success("Password admin diperbarui.");
  }

  function setHours(index: number, patch: Partial<StudioSettings["hours"][number]>) {
    setForm((prev) => ({
      ...prev,
      hours: prev.hours.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    }));
  }

  if (loading) return <p className="text-[13.5px] text-ink-soft">Memuat…</p>;

  return (
    <div className="max-w-[720px]">
      <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink">Pengaturan</h1>
      <p className="mt-1 text-[14px] text-ink-soft">Identitas studio yang tampil di seluruh situs.</p>

      <form
        className="mt-5 space-y-4 rounded-lg border border-line bg-surface p-4"
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate();
        }}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-[12px] text-ink-soft">Nama studio</span>
            <input
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              className="mt-1 min-h-10 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[13.5px] text-ink"
            />
          </label>
          <label className="block">
            <span className="text-[12px] text-ink-soft">Kota</span>
            <input
              value={form.city}
              onChange={(event) => setForm({ ...form, city: event.target.value })}
              className="mt-1 min-h-10 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[13.5px] text-ink"
            />
          </label>
          <label className="block">
            <span className="text-[12px] text-ink-soft">WhatsApp</span>
            <input
              value={form.phone}
              onChange={(event) => setForm({ ...form, phone: event.target.value })}
              className="mt-1 min-h-10 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[13.5px] text-ink"
            />
          </label>
          <label className="block">
            <span className="text-[12px] text-ink-soft">Instagram</span>
            <input
              value={form.instagram}
              onChange={(event) => setForm({ ...form, instagram: event.target.value })}
              className="mt-1 min-h-10 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[13.5px] text-ink"
            />
          </label>
        </div>

        <label className="block">
          <span className="text-[12px] text-ink-soft">Tagline</span>
          <input
            value={form.tagline}
            onChange={(event) => setForm({ ...form, tagline: event.target.value })}
            className="mt-1 min-h-10 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[13.5px] text-ink"
          />
        </label>

        <label className="block">
          <span className="text-[12px] text-ink-soft">Alamat</span>
          <input
            value={form.address}
            onChange={(event) => setForm({ ...form, address: event.target.value })}
            className="mt-1 min-h-10 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[13.5px] text-ink"
          />
        </label>

        <div>
          <p className="text-[12px] text-ink-soft">Jam operasional</p>
          <ul className="mt-1.5 space-y-1.5">
            {form.hours.map((row, index) => (
              <li key={row.day} className="flex flex-wrap items-center gap-2 text-[13px]">
                <span className="w-16 text-ink">{row.day}</span>
                <input
                  type="time"
                  value={row.open.replace(".", ":")}
                  disabled={row.closed}
                  onChange={(event) => setHours(index, { open: event.target.value.replace(":", ".") })}
                  className="min-h-9 rounded-[var(--radius-md)] border border-line bg-surface px-2 text-[12.5px] text-ink disabled:opacity-40"
                />
                <span className="text-ink-soft">–</span>
                <input
                  type="time"
                  value={row.close.replace(".", ":")}
                  disabled={row.closed}
                  onChange={(event) => setHours(index, { close: event.target.value.replace(":", ".") })}
                  className="min-h-9 rounded-[var(--radius-md)] border border-line bg-surface px-2 text-[12.5px] text-ink disabled:opacity-40"
                />
                <label className="flex items-center gap-1.5 text-[12.5px] text-ink-soft">
                  <input
                    type="checkbox"
                    checked={row.closed}
                    onChange={(event) => setHours(index, { closed: event.target.checked })}
                    className="size-3.5 accent-[var(--color-primary)]"
                  />
                  tutup
                </label>
              </li>
            ))}
          </ul>
          <p className="mt-1 text-[11.5px] text-ink-soft">
            Jam ini dipakai form booking untuk menghitung slot. Simpan untuk menerapkan.
          </p>
        </div>

        <div className="flex justify-end">
          <Button type="submit" size="sm" disabled={save.isPending}>
            {save.isPending ? "Menyimpan…" : "Simpan pengaturan"}
          </Button>
        </div>
      </form>

      <section className="mt-6 rounded-lg border border-line bg-surface p-4" aria-labelledby="sandi">
        <h2 id="sandi" className="text-[14px] font-bold text-ink">
          Password admin
        </h2>
        <div className="mt-2 flex flex-wrap gap-2">
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Password baru (min. 6 karakter)"
            minLength={6}
            className="min-h-10 flex-1 rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[13.5px] text-ink"
          />
          <Button
            size="sm"
            variant="secondary"
            disabled={password.length < 6}
            onClick={() => void changePassword()}
          >
            Perbarui
          </Button>
        </div>
      </section>
    </div>
  );
}
