"use client";

import { cn } from "@/lib/cn";
import { DialogBase, type DialogBaseProps } from "./Dialog";

export type ModalProps = DialogBaseProps & { size?: "sm" | "md" | "lg" };

const widths = { sm: "sm:max-w-sm", md: "sm:max-w-lg", lg: "sm:max-w-2xl" };

/** Centered dialog on desktop, full-width bottom panel on phones. */
export function Modal({ size = "md", className, ...props }: ModalProps) {
  return (
    <DialogBase
      {...props}
      className={cn(
        "inset-x-0 bottom-0 top-auto w-full overflow-hidden rounded-t-card sm:inset-0 sm:m-auto sm:h-fit sm:max-h-[85dvh] sm:rounded-card",
        "border border-line",
        widths[size],
        className,
      )}
    />
  );
}
