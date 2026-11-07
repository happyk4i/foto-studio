import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const eyebrowVariants = cva(
  "inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.06em] before:h-px before:w-[18px] before:bg-current before:content-['']",
  {
    variants: {
      tone: { primary: "text-primary", onDark: "text-on-primary", muted: "text-ink-soft" },
    },
    defaultVariants: { tone: "primary" },
  },
);

type EyebrowProps = VariantProps<typeof eyebrowVariants> & {
  className?: string;
  children: React.ReactNode;
};

export function Eyebrow({ tone, className, children }: EyebrowProps) {
  return <p className={cn(eyebrowVariants({ tone }), className)}>{children}</p>;
}
