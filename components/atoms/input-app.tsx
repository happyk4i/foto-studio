import type { ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function InputApp({ className, ...props }: ComponentProps<typeof Input>) {
  return (
    <Input
      className={cn(
        "min-h-11 rounded-md border-line bg-surface text-ink placeholder:text-ink-soft/70 focus-visible:border-primary focus-visible:ring-primary/25",
        className,
      )}
      {...props}
    />
  );
}
