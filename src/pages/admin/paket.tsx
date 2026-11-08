import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAddons, usePackages, useServices } from "@/hooks/use-admin";
import { deleteAddon, deletePackage, saveAddon, savePackage } from "@/lib/queries";
import type { Addon, Package } from "@/lib/types";
import { rupiah } from "@/lib/utils";

type PackageDraft = {
  id?: string;
  service_slug: string;
  name: string;
  duration_minutes: string;
  price: string;
  includes: string;
  is_active: boolean;
  sort_order: string;
};

const emptyDraft = (serviceSlug: string): PackageDraft => ({
  service_slug: serviceSlug,
  name: "",
  duration_minutes: "60",
  price: "",
  includes: "",
  is_active: true,
  sort_order: "0",
});

export function AdminPaket() {
  const { data: services = [] } = useServices();
  const { data: packages = [] } = usePackages();
  const { data: addons = [] } = useAddons();
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<PackageDraft | null>(null);
  const [addonDraft, setAddonDraft] = useState<{ id?: string; name: string; price: string; unit: string } | null>(
    null,
  );

  const save = useMutation({
    mutationFn: async (input: PackageDraft) =>
      savePackage({
        id: input.id,
        service_slug: input.service_slug,
        name: input.name.trim(),
        duration_minutes: Number(input.duration_minutes),
        price: Number(input.price),
        includes: input.includes
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
        is_active: input.is_active,
        sort_order: Number(input.sort_order) || 0,
      }),
    onSuccess: async () => {
      toast.success("Paket disimpan.");
      setDraft(null);
      await queryClient.invalidateQueries();
    },
    onError: (error: Error) => toast.error(`Gagal menyimpan: ${error.message}`),
  });

  const remove = useMutation({
    mutationFn: (id: string) => deletePackage(id),
    onSuccess: async () => {
      toast.success("Paket dihapus.");
      await queryClient.invalidateQueries();
    },
    onError: () => toast.error("Paket ini sudah dipakai booking, nonaktifkan saja."),
  });

  const saveAddonMutation = useMutation({
    mutationFn: async (input: { id?: string; name: string; price: string; unit: string }) =>
      saveAddon({
        id: input.id,
        name: input.name.trim(),
        price: Number(input.price),
        unit: input.unit || "pcs",
      }),
    onSuccess: async () => {
      toast.success("Tambahan disimpan.");
      setAddonDraft(null);
      await queryClient.invalidateQueries();
    },
    onError: () => toast.error("Gagal menyimpan tambahan."),
  });

  function editPackage(item: Package) {
    setDraft({
      id: item.id,
      service_slug: item.service_slug,
      name: item.name,
      duration_minutes: String(item.duration_minutes),
      price: String(item.price),
      includes: item.includes.join("\n"),
      is_active: item.is_active,
      sort_order: String(item.sort_order),
    });
  }

  return (
    <div className="max-w-[900px]">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink">Paket & katalog</h1>
          <p className="mt-1 text-[14px] text-ink-soft">
            Perubahan langsung tampil di situs. Paket nonaktif tidak muncul di form booking.
          </p>
        </div>
        <Button size="sm" onClick={() => setDraft(emptyDraft(services[0]?.slug ?? "prewedding"))}>
          + Paket baru
        </Button>
      </div>

      {draft && (
        <form
          className="mt-4 rounded-lg border border-primary/40 bg-surface p-4"
          onSubmit={(event) => {
            event.preventDefault();
            save.mutate(draft);
          }}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-[12px] text-ink-soft">Layanan</span>
              <select
                value={draft.service_slug}
                onChange={(event) => setDraft({ ...draft, service_slug: event.target.value })}
                className="mt-1 min-h-10 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[13.5px] text-ink"
              >
                {services.map((service) => (
                  <option key={service.slug} value={service.slug}>
                    {service.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-[12px] text-ink-soft">Nama paket</span>
              <input
                value={draft.name}
                required
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                className="mt-1 min-h-10 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[13.5px] text-ink"
              />
            </label>
            <label className="block">
              <span className="text-[12px] text-ink-soft">Durasi (menit)</span>
              <input
                type="number"
                min={15}
                step={15}
                value={draft.duration_minutes}
                required
                onChange={(event) => setDraft({ ...draft, duration_minutes: event.target.value })}
                className="mt-1 min-h-10 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[13.5px] text-ink"
              />
            </label>
            <label className="block">
              <span className="text-[12px] text-ink-soft">Harga (Rp)</span>
              <input
                type="number"
                min={0}
                step={1000}
                value={draft.price}
                required
                onChange={(event) => setDraft({ ...draft, price: event.target.value })}
                className="mt-1 min-h-10 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[13.5px] text-ink"
              />
            </label>
          </div>

          <label className="mt-3 block">
            <span className="text-[12px] text-ink-soft">Isi paket (satu per baris)</span>
            <textarea
              rows={4}
              value={draft.includes}
              onChange={(event) => setDraft({ ...draft, includes: event.target.value })}
              className="mt-1 w-full rounded-[var(--radius-md)] border border-line bg-surface p-3 text-[13.5px] text-ink"
            />
          </label>

          <div className="mt-3 flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-[13px] text-ink">
              <input
                type="checkbox"
                checked={draft.is_active}
                onChange={(event) => setDraft({ ...draft, is_active: event.target.checked })}
                className="size-4 accent-[var(--color-primary)]"
              />
              Tampilkan di situs
            </label>
            <label className="flex items-center gap-2 text-[13px] text-ink">
              Urutan
              <input
                type="number"
                value={draft.sort_order}
                onChange={(event) => setDraft({ ...draft, sort_order: event.target.value })}
                className="min-h-9 w-20 rounded-[var(--radius-md)] border border-line bg-surface px-2 text-[13px] text-ink"
              />
            </label>

            <div className="ml-auto flex gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setDraft(null)}>
                Batal
              </Button>
              <Button type="submit" size="sm" disabled={save.isPending}>
                {save.isPending ? "Menyimpan…" : "Simpan"}
              </Button>
            </div>
          </div>
        </form>
      )}

      <section className="mt-6" aria-labelledby="daftar-paket">
        <h2 id="daftar-paket" className="text-[16px] font-bold text-ink">
          Daftar paket
        </h2>
        <ul className="mt-2 space-y-2">
          {packages.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[13.5px] font-bold text-ink">{item.name}</span>
                  <Badge intent={item.is_active ? "success" : "neutral"} size="sm">
                    {item.is_active ? "tayang" : "draft"}
                  </Badge>
                  <span className="text-[11.5px] capitalize text-ink-soft">{item.service_slug}</span>
                </div>
                <p className="text-[12.5px] text-ink-soft">
                  {rupiah(item.price)} · {item.duration_minutes} menit · {item.includes.length} item
                </p>
              </div>
              <div className="flex gap-1">
                <Button size="sm" variant="secondary" onClick={() => editPackage(item)}>
                  Ubah
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    if (window.confirm(`Hapus paket "${item.name}"?`)) remove.mutate(item.id);
                  }}
                >
                  Hapus
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8" aria-labelledby="tambahan">
        <div className="flex items-end justify-between">
          <h2 id="tambahan" className="text-[16px] font-bold text-ink">
            Tambahan
          </h2>
          <Button size="sm" variant="secondary" onClick={() => setAddonDraft({ name: "", price: "", unit: "pcs" })}>
            + Tambahan
          </Button>
        </div>

        {addonDraft && (
          <form
            className="mt-3 flex flex-wrap items-end gap-2 rounded-lg border border-primary/40 bg-surface p-3"
            onSubmit={(event) => {
              event.preventDefault();
              saveAddonMutation.mutate(addonDraft);
            }}
          >
            <input
              value={addonDraft.name}
              required
              placeholder="Nama"
              onChange={(event) => setAddonDraft({ ...addonDraft, name: event.target.value })}
              className="min-h-10 flex-1 rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[13.5px] text-ink"
            />
            <input
              type="number"
              min={0}
              step={1000}
              required
              placeholder="Harga"
              value={addonDraft.price}
              onChange={(event) => setAddonDraft({ ...addonDraft, price: event.target.value })}
              className="min-h-10 w-32 rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[13.5px] text-ink"
            />
            <input
              value={addonDraft.unit}
              placeholder="pcs"
              onChange={(event) => setAddonDraft({ ...addonDraft, unit: event.target.value })}
              className="min-h-10 w-24 rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[13.5px] text-ink"
            />
            <Button type="submit" size="sm" disabled={saveAddonMutation.isPending}>
              Simpan
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setAddonDraft(null)}>
              Batal
            </Button>
          </form>
        )}

        <ul className="mt-3 space-y-2">
          {addons.map((addon: Addon) => (
            <li
              key={addon.id}
              className="flex items-center justify-between rounded-lg border border-line bg-surface p-3 text-[13px]"
            >
              <span className="text-ink">
                {addon.name} · <strong>{rupiah(addon.price)}</strong>/{addon.unit}
              </span>
              <span className="flex gap-1">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    setAddonDraft({
                      id: addon.id,
                      name: addon.name,
                      price: String(addon.price),
                      unit: addon.unit,
                    })
                  }
                >
                  Ubah
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={async () => {
                    if (!window.confirm(`Hapus tambahan "${addon.name}"?`)) return;
                    try {
                      await deleteAddon(addon.id);
                      toast.success("Tambahan dihapus.");
                      await queryClient.invalidateQueries();
                    } catch {
                      toast.error("Gagal menghapus.");
                    }
                  }}
                >
                  Hapus
                </Button>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
