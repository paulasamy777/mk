"use client";

import { Check } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type StepStatus = "done" | "current" | "todo";

/**
 * One step of the Plan a Trip accordion. Finished steps collapse to a summary with "Edit";
 * the current step is open; later steps are shown but locked (25/26 designs).
 */
export function StepCard({
  number,
  title,
  status,
  summary,
  onEdit,
  children,
}: {
  number: number;
  title: string;
  status: StepStatus;
  summary?: string;
  onEdit?: () => void;
  children?: ReactNode;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const mounted = useRef(false);

  // Move focus to the step that just opened so keyboard and screen-reader users follow along.
  useEffect(() => {
    if (status === "current" && mounted.current) headingRef.current?.focus();
    mounted.current = true;
  }, [status]);

  return (
    <section
      aria-labelledby={`plan-step-${number}`}
      className={cn(
        "min-w-0 rounded-card border border-line",
        status === "current"
          ? "bg-surface-1 p-4 sm:p-7"
          : "bg-ink px-4 py-4 sm:px-7",
      )}
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className={cn(
            "inline-flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
            status === "done" ? "bg-text text-ink" : "border border-muted",
            status === "todo" && "text-muted",
          )}
        >
          {status === "done" ? <Check className="size-4" /> : number}
        </span>
        <div className="min-w-0 flex-1">
          <h2
            id={`plan-step-${number}`}
            ref={headingRef}
            tabIndex={-1}
            className={cn(
              "font-sans text-lg font-semibold tracking-normal focus:outline-none",
              status === "todo" && "text-muted",
            )}
          >
            <span className="sr-only">Step {number} of 5: </span>
            {title}
          </h2>
          {status === "done" && summary ? (
            <p className="truncate text-sm text-muted">{summary}</p>
          ) : null}
        </div>
        {status === "done" && onEdit ? (
          <button
            type="button"
            onClick={onEdit}
            className="shrink-0 rounded-full px-3 py-2 text-sm text-muted hover:text-text"
            aria-label={`Edit ${title.toLowerCase()}`}
          >
            Edit
          </button>
        ) : null}
      </div>
      {status === "current" ? (
        // WEB-03: the opened step's questions fade up into place (transform/opacity only, no layout jump).
        <motion.div
          className="mt-6"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.div>
      ) : null}
    </section>
  );
}

/** Back and Continue. Continue comes first on phones, as in the phone designs. */
export function StepActions({
  onBack,
  continueLabel = "Continue",
  continueType = "submit",
  onContinue,
  pending,
}: {
  onBack?: () => void;
  continueLabel?: string;
  continueType?: "submit" | "button";
  onContinue?: () => void;
  pending?: boolean;
}) {
  return (
    <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-line px-6 font-semibold hover:border-muted"
        >
          <span aria-hidden="true">←</span> Back
        </button>
      ) : (
        <span className="hidden sm:block" />
      )}
      <button
        type={continueType}
        onClick={onContinue}
        disabled={pending}
        className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-yellow px-7 font-semibold text-on-yellow transition-colors hover:bg-yellow-hover disabled:opacity-60"
      >
        {continueLabel} <span aria-hidden="true">→</span>
      </button>
    </div>
  );
}
