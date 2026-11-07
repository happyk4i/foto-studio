import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const badgeAppVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full font-bold",
  {
    variants: {
      intent: {
        neutral: "border border-line bg-surface-muted/60 font-semibold text-ink-soft",
        primary: "bg-primary text-on-primary",
        soft: "bg-primary/10 text-primary",
        success: "bg-success/12 text-success",
        warning: "bg-warning/12 text-warning",
        danger: "bg-error/12 text-error",
      },
      size: {
        sm: "px-2 py-0.5 text-[10px] uppercase tracking-[0.06em]",
        md: "px-2.5 py-1 text-[11.5px]",
        lg: "px-3.5 py-1.5 text-[12px]",
      },
    },
    defaultVariants: { intent: "neutral", size: "md" },
  },
);

type BadgeAppProps = VariantProps<typeof badgeAppVariants> &
  Omit<ComponentProps<"span">, "color">;

export function BadgeApp({ intent, size, className, ...props }: BadgeAppProps) {
  return <span className={cn(badgeAppVariants({ intent, size }), className)} {...props} />;
}
