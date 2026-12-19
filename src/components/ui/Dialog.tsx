"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Shared base for Modal and Sheet, built on the native <dialog> element:
 * focus trap, Esc to close, inert background and top layer for free (UX-13).
 */
export interface DialogBaseProps {
  open: boolean;
  onClose: () => void;
  /** Accessible title, always required. */
  title: string;
  hideTitle?: boolean;
  children: ReactNode;
  className?: string;
}

export function DialogBase({
  open,
  onClose,
  title,
  hideTitle,
  children,
  className,
}: DialogBaseProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      document.documentElement.style.overflow = "hidden";
    } else if (!open && dialog.open) {
      dialog.close();
    }
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // Click on the backdrop (the dialog element itself) closes it.
        if (event.target === event.currentTarget) onClose();
      }}
      className={cn(
        "m-0 max-h-none max-w-none bg-transparent p-0 text-text backdrop:bg-ink/70 backdrop:backdrop-blur-sm",
        className,
      )}
    >
      <div className="flex h-full flex-col bg-surface-1">
        <div className="flex items-center justify-between gap-4 border-b border-line px-4 py-3 sm:px-6">
          <h2 className={cn("min-w-0 text-lg", hideTitle && "sr-only")}>{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="ms-auto inline-flex size-10 shrink-0 items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-text"
            aria-label="Close"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">{children}</div>
      </div>
    </dialog>
  );
}
