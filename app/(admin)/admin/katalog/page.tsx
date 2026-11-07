import type { Metadata } from "next";
import { AdminCatalog } from "@/components/molecules/admin-catalog";
import { listAdminPackages, listAdminStudios } from "@/lib/queries/admin";

export const metadata: Metadata = { title: "Katalog — Studioin Admin" };
export const dynamic = "force-dynamic";

export default async function AdminCatalogPage() {
  const [studios, packages] = await Promise.all([listAdminStudios(), listAdminPackages()]);

  return (
    <div>
      <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink">Katalog</h1>
      <p className="mt-1 text-[14px] text-ink-soft">
        Ubah data studio, atur status tayang, dan kelola paket. Paket nonaktif tidak muncul di halaman
        publik tapi tetap tersimpan untuk riwayat booking.
      </p>

      <div className="mt-6">
        <AdminCatalog studios={studios} packages={packages} />
      </div>
    </div>
  );
}
