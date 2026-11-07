"use client";

import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const filterPillVariants = cva(
  "flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-4 text-[13px] font-semibold transition-all duration-150",
  {
    variants: {
      active: {
        true: "border-primary bg-primary text-on-primary shadow-[var(--shadow-float)]",
        false: "border-line bg-surface text-ink-soft hover:border-ink/20 hover:text-ink",
      },
    },
    defaultVariants: { active: false },
  },
);

type FilterPillProps = VariantProps<typeof filterPillVariants> &
  Omit<ComponentProps<"button">, "className"> & { className?: string; showCheck?: boolean };

export function FilterPill({
  active,
  showCheck = true,
  className,
  children,
  ...props
}: FilterPillProps) {
  return (
    <button
      type="button"
      aria-pressed={Boolean(active)}
      className={cn(filterPillVariants({ active }), className)}
      {...props}
    >
      {active && showCheck && (
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="m5 12.5 4.5 4.5L19 7.5"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
      {children}
    </button>
  );
}
