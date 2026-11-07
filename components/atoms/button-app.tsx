import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const buttonAppVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-full font-bold transition-all duration-200 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-on-primary shadow-[var(--shadow-float)] hover:bg-primary-hover hover:shadow-[var(--shadow-lift)]",
        secondary:
          "border border-line bg-surface font-semibold text-ink hover:border-ink/25 hover:bg-surface-muted",
        ghost: "font-semibold text-ink-soft hover:bg-surface-muted hover:text-ink",
        link: "font-bold text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary",
      },
      size: {
        sm: "min-h-9 px-3.5 text-[13px]",
        md: "min-h-11 px-5 text-[14px]",
        lg: "min-h-12 px-7 text-[15px]",
      },
      block: { true: "w-full", false: "" },
    },
    defaultVariants: { variant: "primary", size: "md", block: false },
  },
);

type Variants = VariantProps<typeof buttonAppVariants>;
type Common = Variants & { className?: string; children: ReactNode };

type ButtonProps = Common &
  Omit<ComponentProps<"button">, "className" | "children"> & { href?: undefined };
type AnchorProps = Common &
  Omit<ComponentProps<"a">, "className" | "children"> & { href: string };

export function ButtonApp({
  variant,
  size,
  block,
  className,
  children,
  ...props
}: ButtonProps | AnchorProps) {
  const classes = cn(buttonAppVariants({ variant, size, block }), className);

  if ("href" in props && props.href !== undefined) {
    const { href, ...rest } = props as AnchorProps;
    return (
      <a href={href} className={classes} {...rest}>
        {children}
      </a>
    );
  }

  return (
    <button className={classes} {...(props as ButtonProps)}>
      {children}
    </button>
  );
}
