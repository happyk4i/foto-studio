import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

const button = cva(
  "inline-flex items-center justify-center gap-2 rounded-full font-bold transition-[background-color,color,box-shadow,transform] duration-150 ease-out disabled:pointer-events-none disabled:opacity-55",
  {
    variants: {
      variant: {
        primary:
          "bg-brand-gradient text-on-primary shadow-[0_8px_24px_rgba(0,72,152,0.18)] hover:brightness-110",
        secondary: "border border-line bg-surface text-ink hover:border-primary/40 hover:text-primary",
        ghost: "text-ink-soft hover:bg-surface-muted hover:text-ink",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        sm: "min-h-9 px-3.5 text-[13px]",
        md: "min-h-11 px-5 text-[14px]",
        lg: "min-h-12 px-6 text-[15px]",
      },
      block: { true: "w-full", false: "" },
    },
    defaultVariants: { variant: "primary", size: "md", block: false },
  },
);

type Props = VariantProps<typeof button> &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> & {
    to?: string;
    href?: string;
    className?: string;
  };

export function Button({ variant, size, block, className, to, href, ...rest }: Props) {
  const classes = cn(button({ variant, size, block }), className);

  if (to) {
    return (
      <Link to={to} className={classes}>
        {rest.children}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={classes}>
        {rest.children}
      </a>
    );
  }
  return <button className={classes} {...rest} />;
}
