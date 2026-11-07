import type { Metadata } from "next";
import { AdminReviewList } from "@/components/molecules/admin-review-list";
import { listAdminReviews } from "@/lib/queries/admin";

export const metadata: Metadata = { title: "Moderasi ulasan — Studioin" };
export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const reviews = await listAdminReviews();

  return (
    <div className="max-w-[880px]">
      <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink">Moderasi ulasan</h1>
      <p className="mt-1 text-[14px] text-ink-soft">
        Ulasan yang disembunyikan langsung hilang dari halaman publik dan tidak lagi dihitung ke
        rating studio.
      </p>

      <div className="mt-6">
        <AdminReviewList reviews={reviews} />
      </div>
    </div>
  );
}
