import { cva, type VariantProps } from "class-variance-authority";
import { BadgeApp } from "@/components/atoms/badge-app";
import { PriceTag } from "@/components/atoms/price-tag";
import { RatingStars } from "@/components/atoms/rating-stars";
import { cn } from "@/lib/utils";
import type { Studio } from "@/lib/types";

const studioCardVariants = cva(
  "group relative flex flex-col overflow-hidden rounded-lg border border-line bg-surface transition-all duration-200 hover:-translate-y-1 hover:shadow-[var(--shadow-float)]",
  {
    variants: {
      featured: { true: "hover:border-primary/30", false: "" },
    },
    defaultVariants: { featured: false },
  },
);

type StudioCardProps = VariantProps<typeof studioCardVariants> & {
  studio: Studio;
  href: string;
  className?: string;
};

export function StudioCard({ studio, href, featured, className }: StudioCardProps) {
  return (
    <article className={cn(studioCardVariants({ featured }), className)}>
      <div className="relative overflow-hidden">
        <img
          src={studio.image}
          alt={studio.alt}
          width={800}
          height={600}
          loading="lazy"
          className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <BadgeApp size="sm" className="absolute left-3 top-3 bg-surface/95 text-primary backdrop-blur-sm">
          {studio.type}
        </BadgeApp>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-[17px] font-bold leading-tight tracking-[-0.01em]">
              <a href={href} className="after:absolute after:inset-0 after:content-['']">
                {studio.name}
              </a>
            </h3>
            <p className="mt-1 flex items-center gap-1 text-[13px] text-ink-soft">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <circle cx="12" cy="10" r="2.4" stroke="currentColor" strokeWidth="1.8" />
              </svg>
              {studio.city}
            </p>
          </div>
          <RatingStars value={studio.rating} count={studio.reviewCount} className="shrink-0" />
        </div>

        <ul className="mt-4 flex flex-wrap gap-1.5">
          {studio.facilities.map((f) => (
            <li key={f}>
              <BadgeApp intent="neutral" size="md" className="text-[11.5px]">
                {f}
              </BadgeApp>
            </li>
          ))}
        </ul>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-line pt-4 md:mt-5">
          <PriceTag amount={studio.priceFrom} />
          <span className="pb-1 text-[13px] font-bold text-primary transition-colors group-hover:text-primary-hover">
            Lihat detail →
          </span>
        </div>
      </div>
    </article>
  );
}
