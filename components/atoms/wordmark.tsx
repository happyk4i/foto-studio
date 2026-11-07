import { cn } from "@/lib/utils";

type WordmarkProps = {
  href?: string;
  onDark?: boolean;
  className?: string;
};

export function Wordmark({ href = "/", onDark = false, className }: WordmarkProps) {
  return (
    <a
      href={href}
      className={cn(
        "flex items-center gap-2.5 text-[19px] font-extrabold tracking-[-0.03em]",
        onDark ? "text-on-primary" : "text-ink",
        className,
      )}
    >
      <span className="grid size-8 place-items-center rounded-[10px] bg-primary text-on-primary">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M12 7.2 16 14.4H8L12 7.2Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      Studioin
    </a>
  );
}
