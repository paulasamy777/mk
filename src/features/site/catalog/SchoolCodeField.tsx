"use client";

import { ArrowRight, Loader2, Lock, X } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { cn } from "@/lib/cn";

interface SchoolCodeFieldProps {
  /** School name once a code is unlocked. Shows a removable chip instead of the field. */
  unlockedSchool: string | null;
  /** The code in the URL, used to prefill the field after a failed link. */
  defaultCode?: string;
  error?: string | null;
  pending?: boolean;
  onSubmit: (code: string) => void;
  onClear: () => void;
  className?: string;
}

/**
 * WEB-20 / WEB-22: a small school-code control that lives inside the filter row, not a banner.
 * Placeholder is exactly "School code" and never a real school name.
 */
export function SchoolCodeField({
  unlockedSchool,
  defaultCode = "",
  error,
  pending,
  onSubmit,
  onClear,
  className,
}: SchoolCodeFieldProps) {
  const id = useId();
  const [value, setValue] = useState(defaultCode);
  const [prevDefault, setPrevDefault] = useState(defaultCode);
  if (prevDefault !== defaultCode) {
    // Keep the field in step when the code in the URL changes (React's "adjust state on prop change" pattern).
    setPrevDefault(defaultCode);
    setValue(defaultCode);
  }

  if (unlockedSchool) {
    return (
      <div className={cn("flex min-w-0", className)}>
        <span className="inline-flex h-12 min-w-0 items-center gap-2 rounded-full border border-yellow/40 bg-yellow/10 ps-4 pe-1 text-sm font-semibold text-text">
          <Lock aria-hidden="true" className="size-4 shrink-0 text-yellow" />
          <span className="truncate" title={unlockedSchool}>{unlockedSchool}</span>
          <button
            type="button"
            onClick={() => {
              setValue("");
              onClear();
            }}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-text"
            aria-label={`Remove school code for ${unlockedSchool}`}
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </span>
      </div>
    );
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const code = value.trim();
    if (code) onSubmit(code);
  };

  return (
    <form onSubmit={handleSubmit} className={cn("flex min-w-0 flex-col gap-1", className)} noValidate>
      <label htmlFor={id} className="sr-only">
        School code
      </label>
      <div
        className={cn(
          "flex h-12 min-w-0 items-center rounded-full border bg-surface-1 transition-colors focus-within:border-yellow",
          error ? "border-error" : "border-line",
        )}
      >
        {/* Below 368px the lock icon gives its room to the placeholder, so "School code" is never cut. */}
        <Lock aria-hidden="true" className="ms-4 hidden size-4 shrink-0 text-muted xs:block" />
        <input
          id={id}
          name="school-code"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="School code"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="h-full w-full min-w-0 bg-transparent ps-4 pe-2 text-base xs:ps-2.5 text-text uppercase placeholder:text-muted placeholder:normal-case focus:outline-none"
        />
        <button
          type="submit"
          disabled={pending || !value.trim()}
          className="me-1 inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-yellow text-on-yellow transition-colors hover:bg-yellow-hover disabled:opacity-50"
          aria-label="Unlock school trips"
        >
          {pending ? (
            <Loader2 aria-hidden="true" className="size-4 animate-spin" />
          ) : (
            <ArrowRight aria-hidden="true" className="size-4" />
          )}
        </button>
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="ps-4 text-sm text-error">
          {error}
        </p>
      ) : null}
    </form>
  );
}
