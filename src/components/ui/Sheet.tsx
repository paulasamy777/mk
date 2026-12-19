"use client";

import { cn } from "@/lib/cn";
import { DialogBase, type DialogBaseProps } from "./Dialog";

export type SheetProps = DialogBaseProps & { side?: "right" | "left" | "bottom" };

const sides = {
  right: "inset-y-0 right-0 left-auto h-dvh w-full max-w-sm border-l",
  left: "inset-y-0 left-0 right-auto h-dvh w-full max-w-sm border-r",
  bottom: "inset-x-0 bottom-0 top-auto max-h-[85dvh] w-full rounded-t-card border-t",
};

/** Side panel: phone menu (WEB-01), phone filters (WEB-24). Works from 320px. */
export function Sheet({ side = "right", className, ...props }: SheetProps) {
  return <DialogBase {...props} className={cn("fixed border-line", sides[side], className)} />;
}
