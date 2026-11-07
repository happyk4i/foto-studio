import { cn } from "@/lib/utils";

function Star() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="m12 3.5 2.6 5.5 6 .8-4.4 4.2 1.1 5.9L12 17.1l-5.3 2.8 1.1-5.9L3.4 9.8l6-.8L12 3.5Z" />
    </svg>
  );
}

type RatingStarsProps = {
  value: number;
  count?: number;
  className?: string;
  showValue?: boolean;
};

export function RatingStars({ value, count, className, showValue = true }: RatingStarsProps) {
  return (
    <p className={cn("flex items-center gap-1 text-[13px] font-bold text-ink", className)}>
      <span className="text-warning" aria-hidden="true">
        <Star />
      </span>
      {showValue && <span>{value.toFixed(1).replace(".", ",")}</span>}
      {count !== undefined && (
        <span className="font-normal text-ink-soft">({count})</span>
      )}
      <span className="sr-only">
        Rating {value} dari 5{count !== undefined ? `, ${count} ulasan` : ""}
      </span>
    </p>
  );
}
