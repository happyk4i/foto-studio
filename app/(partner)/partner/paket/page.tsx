import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PackageManager } from "@/components/molecules/package-manager";
import { getPartnerContext, getPartnerPackages } from "@/lib/queries/partner";

export const metadata: Metadata = { title: "Paket studio — Studioin" };
export const dynamic = "force-dynamic";

export default async function PartnerPackagesPage() {
  const ctx = await getPartnerContext();
  if (!ctx?.studio) notFound();

  const packages = await getPartnerPackages(ctx.studio.id);

  return (
    <div className="max-w-[780px]">
      <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink">Paket</h1>
      <p className="mt-1 text-[14px] text-ink-soft">
        Paket aktif langsung muncul di halaman publik. Paket nonaktif tetap tersimpan untuk riwayat.
      </p>

      <div className="mt-6">
        <PackageManager packages={packages} />
      </div>
    </div>
  );
}
