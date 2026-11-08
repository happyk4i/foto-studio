import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badge = cva(
  "inline-flex items-center gap-1.5 rounded-full font-bold uppercase tracking-[0.06em]",
  {
    variants: {
      intent: {
        neutral: "bg-surface-muted text-ink",
        primary: "bg-primary/10 text-primary",
        success: "bg-success/12 text-success",
        warning: "bg-warning/15 text-ink",
        danger: "bg-error/12 text-error",
        soft: "border border-line bg-surface text-ink-soft",
      },
      size: { sm: "px-2 py-0.5 text-[10px]", md: "px-3 py-1 text-[11px]" },
    },
    defaultVariants: { intent: "neutral", size: "md" },
  },
);

export function Badge({
  intent,
  size,
  className,
  children,
}: VariantProps<typeof badge> & { className?: string; children: React.ReactNode }) {
  return <span className={cn(badge({ intent, size }), className)}>{children}</span>;
}
