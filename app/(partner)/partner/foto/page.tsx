import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StudioGalleryManager } from "@/components/molecules/studio-gallery-manager";
import { getPartnerContext, getPartnerPhotos } from "@/lib/queries/partner";

export const metadata: Metadata = { title: "Foto studio — Studioin" };
export const dynamic = "force-dynamic";

export default async function PartnerPhotosPage() {
  const ctx = await getPartnerContext();
  if (!ctx?.studio) notFound();

  const photos = await getPartnerPhotos(ctx.studio.id);

  return (
    <div className="max-w-[860px]">
      <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink">Foto studio</h1>
      <p className="mt-1 text-[14px] text-ink-soft">
        Foto pertama yang dijadikan cover tampil di katalog dan halaman publik{" "}
        <a href={`/studio/${ctx.studio.slug}`} className="font-semibold text-primary">
          /studio/{ctx.studio.slug}
        </a>
        .
      </p>

      <div className="mt-6">
        <StudioGalleryManager
          studioId={ctx.studio.id}
          photos={photos}
          coverPath={ctx.studio.cover_url}
        />
      </div>
    </div>
  );
}
