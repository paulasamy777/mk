"use client";

import { Minus, Plus } from "lucide-react";
import { useId } from "react";
import { cn } from "@/lib/cn";

/** Radio pills used for month, length and grade (25/26 Plan a Trip designs). */
export function ChoicePills<T extends string | number>({
  legend,
  name,
  options,
  value,
  onChange,
  error,
}: {
  legend: string;
  name: string;
  options: ReadonlyArray<{ value: T; label: string }>;
  value: T | null;
  onChange: (value: T) => void;
  error?: string;
}) {
  const errorId = useId();
  return (
    <fieldset
      className="min-w-0"
      aria-describedby={error ? errorId : undefined}
    >
      <legend className="text-lg font-semibold">{legend}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((option) => {
          const checked = option.value === value;
          return (
            <label
              key={String(option.value)}
              className={cn(
                "inline-flex h-12 cursor-pointer items-center gap-3 rounded-full border ps-4 pe-5 text-base transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-yellow",
                checked
                  ? "border-yellow bg-yellow/10"
                  : "border-line bg-surface-2 hover:border-muted",
              )}
            >
              <input
                type="radio"
                name={name}
                checked={checked}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={cn(
                  "inline-flex size-5 items-center justify-center rounded-full border-2",
                  checked ? "border-yellow" : "border-muted",
                )}
              >
                {checked ? (
                  <span className="size-2.5 rounded-full bg-yellow" />
                ) : null}
              </span>
              {option.label}
            </label>
          );
        })}
      </div>
      {error ? (
        <p id={errorId} className="mt-2 text-sm text-error">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

/** − value + control for students and teachers. The number box is a real 16px input. */
export function NumberStepper({
  label,
  hint,
  value,
  min,
  max,
  onChange,
  error,
}: {
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  error?: string;
}) {
  const id = useId();
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  const roundButton =
    "inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-ink text-text transition-colors hover:bg-line disabled:opacity-40";
  return (
    <div className="min-w-0 rounded-card bg-surface-2 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <label htmlFor={id} className="text-lg font-semibold">
            {label}
          </label>
          {hint ? <p className="text-sm text-muted">{hint}</p> : null}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className={roundButton}
            onClick={() =>
              onChange(clamp(Number.isFinite(value) ? value - 1 : min))
            }
            disabled={value <= min}
            aria-label={`Fewer ${label.toLowerCase()}`}
          >
            <Minus aria-hidden="true" className="size-5" />
          </button>
          <input
            id={id}
            type="number"
            inputMode="numeric"
            min={min}
            max={max}
            value={Number.isFinite(value) ? value : ""}
            onChange={(e) => {
              // Keep what was typed (even 600 or 2.5) so the step's validation can explain the limit,
              // instead of silently changing the number. An empty box becomes NaN, shown as empty.
              onChange(
                e.target.value === "" ? Number.NaN : Number(e.target.value),
              );
            }}
            aria-invalid={error ? true : undefined}
            className="h-11 w-20 rounded-full border border-transparent bg-ink text-center text-base font-semibold text-text focus:border-yellow focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
          <button
            type="button"
            className={roundButton}
            onClick={() =>
              onChange(clamp(Number.isFinite(value) ? value + 1 : min))
            }
            disabled={value >= max}
            aria-label={`More ${label.toLowerCase()}`}
          >
            <Plus aria-hidden="true" className="size-5" />
          </button>
        </div>
      </div>
      {error ? <p className="mt-2 text-sm text-error">{error}</p> : null}
    </div>
  );
}
