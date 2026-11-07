import { cn } from "@/lib/utils";
import { rupiah } from "@/lib/types";

type PriceTagProps = {
  amount: number;
  label?: string;
  suffix?: string;
  size?: "sm" | "lg";
  onDark?: boolean;
  className?: string;
};

export function PriceTag({
  amount,
  label = "Mulai",
  suffix = "/ sesi",
  size = "lg",
  onDark = false,
  className,
}: PriceTagProps) {
  return (
    <p className={cn("text-[13px] text-ink-soft", onDark && "text-on-primary/85", className)}>
      {label}{" "}
      <span
        className={cn(
          "block font-extrabold tracking-[-0.02em]",
          size === "lg" ? "text-[18px]" : "text-[15px]",
          onDark ? "text-on-primary" : "text-ink",
        )}
      >
        {rupiah(amount)}
        {suffix && (
          <span
            className={cn(
              "text-[12px] font-medium",
              onDark ? "text-on-primary/80" : "text-ink-soft",
            )}
          >
            {" "}
            {suffix}
          </span>
        )}
      </span>
    </p>
  );
}
