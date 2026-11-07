import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StudioSettingsForm } from "@/components/molecules/studio-settings-form";
import { getPartnerContext } from "@/lib/queries/partner";

export const metadata: Metadata = { title: "Kelola studio — Studioin" };
export const dynamic = "force-dynamic";

export default async function PartnerStudioPage() {
  const ctx = await getPartnerContext();
  if (!ctx?.studio) notFound();

  return (
    <div className="max-w-[720px]">
      <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink">Kelola studio</h1>
      <p className="mt-1 text-[14px] text-ink-soft">
        Informasi ini yang dibaca calon pelanggan di halaman{" "}
        <a href={`/studio/${ctx.studio.slug}`} className="font-semibold text-primary">
          /studio/{ctx.studio.slug}
        </a>
        .
      </p>

      <div className="mt-6 rounded-xl border border-line bg-surface p-6">
        <StudioSettingsForm studio={ctx.studio} />
      </div>
    </div>
  );
}
