import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface CheckCardProps {
  label: ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Right-hand detail, for example "+ EGP 650". */
  aside?: ReactNode;
  error?: string;
  name?: string;
}

/** Native checkbox styled as a selectable card (add-ons, permission-slip ticks). */
export function CheckCard({ label, checked, onChange, aside, error, name }: CheckCardProps) {
  return (
    <label
      className={cn(
        "flex min-h-12 min-w-0 cursor-pointer items-start gap-3 rounded-xl border bg-surface-1 px-4 py-3 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-yellow",
        checked ? "border-yellow bg-yellow/10" : error ? "border-error" : "border-line hover:border-muted",
      )}
    >
      <input
        type="checkbox"
        name={name}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        aria-invalid={error ? true : undefined}
        className="mt-1 size-4 shrink-0 accent-yellow"
      />
      <span className="min-w-0 flex-1 break-words">{label}</span>
      {aside ? <span className="shrink-0 font-semibold tabular-nums">{aside}</span> : null}
    </label>
  );
}
