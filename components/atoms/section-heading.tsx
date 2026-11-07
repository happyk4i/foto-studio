import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const sectionHeadingVariants = cva("font-normal text-ink", {
  variants: {
    tone: {
      editorial: "font-serif leading-[1.1] tracking-[-0.01em]",
      ui: "font-sans font-bold leading-tight tracking-[-0.02em]",
    },
    size: {
      sm: "text-[clamp(1.6rem,2.6vw,2rem)]",
      md: "text-[clamp(2rem,4vw,3.25rem)]",
      lg: "text-[clamp(2rem,3.8vw,3.1rem)]",
    },
    align: { left: "text-left", center: "mx-auto text-center" },
    onDark: { true: "text-on-primary", false: "" },
  },
  defaultVariants: { tone: "editorial", size: "md", align: "left", onDark: false },
});

type SectionHeadingProps = VariantProps<typeof sectionHeadingVariants> & {
  as?: "h1" | "h2" | "h3";
  id?: string;
  className?: string;
  children: ReactNode;
};

export function SectionHeading({
  as: Tag = "h2",
  tone,
  size,
  align,
  onDark,
  className,
  children,
  ...rest
}: SectionHeadingProps) {
  return (
    <Tag
      className={cn(sectionHeadingVariants({ tone, size, align, onDark }), className)}
      {...rest}
    >
      {children}
    </Tag>
  );
}
