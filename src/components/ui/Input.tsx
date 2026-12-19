import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";

const fieldBase =
  // text-base = 16px minimum (UX-10, WEB-26). Do not reduce. ps-4 = comfortable start padding.
  "block w-full min-w-0 rounded-xl border bg-surface-1 ps-4 pe-4 text-base text-text placeholder:text-muted transition-colors focus:border-yellow focus:outline-none disabled:opacity-50";

interface FieldProps {
  label: string;
  /** Visually hide the label but keep it for screen readers (UX-13: every input has a label). */
  hideLabel?: boolean;
  hint?: ReactNode;
  /** Inline error from SRS 7.3 `fields`. */
  error?: string;
}

function FieldShell({
  id,
  label,
  hideLabel,
  hint,
  error,
  children,
}: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className={cn("text-sm font-medium text-text", hideLabel && "sr-only")}>
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-error">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function describedBy(id: string, error?: string, hint?: ReactNode) {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

export type InputProps = Omit<ComponentProps<"input">, "size"> & FieldProps;

export function Input({ label, hideLabel, hint, error, id, className, ...props }: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <FieldShell id={inputId} label={label} hideLabel={hideLabel} hint={hint} error={error}>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(inputId, error, hint)}
        className={cn(fieldBase, "h-12", error ? "border-error" : "border-line", className)}
        {...props}
      />
    </FieldShell>
  );
}

export type TextareaProps = ComponentProps<"textarea"> & FieldProps;

export function Textarea({ label, hideLabel, hint, error, id, className, rows = 4, ...props }: TextareaProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <FieldShell id={inputId} label={label} hideLabel={hideLabel} hint={hint} error={error}>
      <textarea
        id={inputId}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(inputId, error, hint)}
        className={cn(fieldBase, "py-3", error ? "border-error" : "border-line", className)}
        {...props}
      />
    </FieldShell>
  );
}

export type SelectProps = ComponentProps<"select"> & FieldProps;

export function Select({ label, hideLabel, hint, error, id, className, children, ...props }: SelectProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <FieldShell id={inputId} label={label} hideLabel={hideLabel} hint={hint} error={error}>
      <select
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(inputId, error, hint)}
        className={cn(fieldBase, "h-12", error ? "border-error" : "border-line", className)}
        {...props}
      >
        {children}
      </select>
    </FieldShell>
  );
}
