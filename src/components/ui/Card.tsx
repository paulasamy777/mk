import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export type CardProps = ComponentProps<"div"> & {
  /** Raised = surface-2 (inside another card). */
  raised?: boolean;
  padded?: boolean;
};

export function Card({ raised, padded = true, className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "min-w-0 rounded-card border border-line",
        raised ? "bg-surface-2" : "bg-surface-1",
        padded && "p-4 sm:p-6",
        className,
      )}
      {...props}
    />
  );
}
