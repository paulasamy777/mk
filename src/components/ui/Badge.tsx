import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone = "neutral" | "yellow" | "success" | "error" | "muted";

// UX-02: the yellow tone uses dark text.
const tones: Record<BadgeTone, string> = {
  neutral: "bg-surface-2 text-text border-line",
  yellow: "bg-yellow text-on-yellow border-yellow",
  success: "bg-success/15 text-success border-success/30",
  error: "bg-error/15 text-error border-error/30",
  muted: "bg-transparent text-muted border-line",
};

export type BadgeProps = ComponentProps<"span"> & { tone?: BadgeTone };

export function Badge({ tone = "neutral", className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
