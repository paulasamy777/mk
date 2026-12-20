import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type StepCardState = "open" | "done" | "upcoming";

interface StepCardProps {
  number: number;
  title: string;
  state: StepCardState;
  /** One-line recap shown when the step is done. */
  summary?: ReactNode;
  /** Shown on done steps that can still be changed. */
  onEdit?: () => void;
  children?: ReactNode;
}

/** One of the four booking steps (designs 04–08): open, done with a recap and Edit, or upcoming. */
export function StepCard({ number, title, state, summary, onEdit, children }: StepCardProps) {
  const headingId = `booking-step-${number}`;
  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        "min-w-0 rounded-card border",
        state === "open" ? "border-line bg-surface-1 p-4 sm:p-6" : "border-line px-4 py-4 sm:px-6 sm:py-5",
        state === "done" && "bg-surface-1",
      )}
    >
      <div className="flex items-center gap-3 sm:gap-4">
        <span
          aria-hidden="true"
          className={cn(
            "inline-flex size-8 shrink-0 items-center justify-center rounded-full text-sm sm:size-7",
            state === "done" && "bg-text text-ink",
            state === "open" && "border border-muted text-text",
            state === "upcoming" && "border border-line text-muted",
          )}
        >
          {state === "done" ? <Check className="size-4" strokeWidth={3} /> : number}
        </span>
        <div className="min-w-0 flex-1">
          <h2
            id={headingId}
            className={cn(
              "font-sans text-lg font-medium tracking-normal",
              state === "upcoming" ? "text-muted" : "text-text",
            )}
          >
            <span className="sr-only">Step {number} of 4: </span>
            {title}
            {state === "done" ? <span className="sr-only"> (done)</span> : null}
          </h2>
          {state === "done" && summary ? <p className="mt-0.5 text-sm break-words text-muted">{summary}</p> : null}
        </div>
        {state === "done" && onEdit ? (
          <button
            type="button"
            onClick={onEdit}
            className="shrink-0 rounded-full px-3 py-2 text-sm text-muted hover:bg-surface-2 hover:text-text"
          >
            Edit<span className="sr-only"> {title}</span>
          </button>
        ) : null}
      </div>
      {state === "open" && children ? <div className="mt-5 sm:mt-6 sm:ps-11">{children}</div> : null}
    </section>
  );
}
