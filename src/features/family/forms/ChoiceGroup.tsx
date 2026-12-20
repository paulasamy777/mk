"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";

export interface Choice<T extends string> {
  value: T;
  label: string;
  description?: string;
}

interface ChoiceGroupProps<T extends string> {
  legend: string;
  name: string;
  choices: ReadonlyArray<Choice<T>>;
  value: T | "" | null;
  onChange: (value: T) => void;
  error?: string;
  hint?: string;
  /** Cards in a row from small screens up (default), always stacked, or compact pills that wrap. */
  layout?: "row" | "stack" | "chips";
  className?: string;
}

/**
 * Native radio group styled as selectable cards. Keyboard: Tab into the group, arrows to move (UX-13).
 * Selected state uses yellow border only, never white text on yellow (UX-02).
 */
export function ChoiceGroup<T extends string>({
  legend,
  name,
  choices,
  value,
  onChange,
  error,
  hint,
  layout = "row",
  className,
}: ChoiceGroupProps<T>) {
  const id = useId();
  const messageId = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <fieldset className={cn("flex min-w-0 flex-col gap-1.5", className)} aria-describedby={messageId}>
      <legend className="mb-1.5 text-sm font-medium text-text">{legend}</legend>
      {hint && !error ? (
        <p id={`${id}-hint`} className="-mt-1 mb-1 text-sm text-muted">
          {hint}
        </p>
      ) : null}
      <div
        className={cn(
          layout === "chips" ? "flex flex-wrap gap-2" : "grid gap-2",
          layout === "row" && "xs:grid-flow-col xs:auto-cols-fr",
        )}
      >
        {choices.map((choice) => {
          const checked = value === choice.value;
          return (
            <label
              key={choice.value}
              className={cn(
                "flex min-h-12 min-w-0 cursor-pointer gap-3 border bg-surface-1 px-4 py-3 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-yellow",
                layout === "chips" ? "items-center rounded-full" : "items-start rounded-xl",
                checked ? "border-yellow bg-yellow/10" : error ? "border-error" : "border-line hover:border-muted",
              )}
            >
              <input
                type="radio"
                name={name}
                value={choice.value}
                checked={checked}
                onChange={() => onChange(choice.value)}
                className={cn("size-4 shrink-0 accent-yellow", layout !== "chips" && "mt-1")}
              />
              <span className="min-w-0">
                <span className="block text-base break-words">{choice.label}</span>
                {choice.description ? (
                  <span className="mt-0.5 block text-sm break-words text-muted">{choice.description}</span>
                ) : null}
              </span>
            </label>
          );
        })}
      </div>
      {error ? (
        <p id={`${id}-error`} className="text-sm text-error">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
