"use client";

import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { cn } from "@/lib/cn";
import {
  DEFAULT_FILTERS,
  SORT_OPTIONS,
  TRIP_TYPES,
  type CatalogFilters as Filters,
  type CatalogSort,
  type TripType,
} from "./catalog";

interface CatalogFiltersProps {
  filters: Filters;
  onChange: (next: Filters) => void;
  months: Array<{ value: string; label: string }>;
  /** Name of the destination picked from a tile, shown as a removable chip. */
  destinationName: string | null;
  /** The school-code control (WEB-22). Rendered inside the filter row on every size. */
  schoolCode: ReactNode;
}

/**
 * WEB-24: type switch, month and sort. On phones and tablets the month and sort move into a Sheet,
 * the type switch scrolls sideways and the school code stays in the row.
 */
export function CatalogFilters({ filters, onChange, months, destinationName, schoolCode }: CatalogFiltersProps) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch });
  const sheetCount = (filters.month !== "any" ? 1 : 0) + (filters.sort !== DEFAULT_FILTERS.sort ? 1 : 0);

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex min-w-0 flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <TypeSwitch value={filters.type} onChange={(type) => set({ type })} />

        <div className="flex min-w-0 items-start gap-3">
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full border border-line px-4 text-base font-semibold text-text hover:border-muted lg:hidden"
          >
            <SlidersHorizontal aria-hidden="true" className="size-5" />
            Filters
            {sheetCount > 0 ? (
              <span className="inline-flex size-5 items-center justify-center rounded-full bg-yellow text-xs text-on-yellow">
                {sheetCount}
              </span>
            ) : null}
          </button>

          <div className="min-w-0 flex-1 lg:w-56 lg:flex-none">{schoolCode}</div>

          <div className="hidden gap-3 lg:flex">
            <MonthSelect value={filters.month} months={months} onChange={(month) => set({ month })} className="w-48" />
            <SortSelect value={filters.sort} onChange={(sort) => set({ sort })} className="w-52" />
          </div>
        </div>
      </div>

      {destinationName ? (
        <div>
          <button
            type="button"
            onClick={() => set({ destination: null })}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-surface-1 ps-4 pe-3 text-sm font-semibold text-text hover:border-muted"
            aria-label={`Remove destination filter: ${destinationName}`}
          >
            {destinationName}
            <X aria-hidden="true" className="size-4 text-muted" />
          </button>
        </div>
      ) : null}

      <Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="Filters" side="bottom">
        <div className="flex flex-col gap-4">
          <MonthSelect value={filters.month} months={months} onChange={(month) => set({ month })} />
          <SortSelect value={filters.sort} onChange={(sort) => set({ sort })} />
          <div className="mt-2 flex flex-col-reverse gap-3 xs:flex-row">
            <Button
              variant="outline"
              className="xs:flex-1"
              onClick={() => onChange({ ...filters, month: DEFAULT_FILTERS.month, sort: DEFAULT_FILTERS.sort })}
            >
              Clear
            </Button>
            <Button className="xs:flex-1" onClick={() => setSheetOpen(false)}>
              Show trips
            </Button>
          </div>
        </div>
      </Sheet>
    </div>
  );
}

function TypeSwitch({ value, onChange }: { value: TripType; onChange: (type: TripType) => void }) {
  return (
    <div className="max-w-full min-w-0 overflow-x-auto [scrollbar-width:none]">
      <div role="group" aria-label="Trip type" className="inline-flex gap-1 rounded-full bg-surface-1 p-1">
        {TRIP_TYPES.map((type) => {
          const active = type.value === value;
          return (
            <button
              key={type.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(type.value)}
              className={cn(
                "h-10 shrink-0 rounded-full px-4 text-base font-semibold whitespace-nowrap transition-colors sm:px-5",
                active ? "bg-text text-ink" : "text-muted hover:text-text",
              )}
            >
              {type.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

type FieldSelectProps = ComponentProps<"select"> & { label: string };

/** Native select with its label inside the box, as in 02-Trips-Catalog.jpg. Text stays 16px (WEB-26). */
function FieldSelect({ label, className, children, ...props }: FieldSelectProps) {
  const id = useId();
  return (
    <div
      className={cn(
        "relative flex h-14 min-w-0 flex-col justify-center rounded-xl border border-line bg-surface-1 transition-colors focus-within:border-yellow",
        className,
      )}
    >
      <label htmlFor={id} className="pointer-events-none absolute top-2 start-4 text-xs text-muted">
        {label}
      </label>
      <select
        id={id}
        className="h-full w-full min-w-0 cursor-pointer appearance-none rounded-xl bg-transparent ps-4 pe-10 pt-5 text-base font-medium text-text focus:outline-none"
        {...props}
      >
        {children}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute end-4 size-4 text-muted" />
    </div>
  );
}

function MonthSelect({
  value,
  months,
  onChange,
  className,
}: {
  value: string;
  months: Array<{ value: string; label: string }>;
  onChange: (month: string) => void;
  className?: string;
}) {
  return (
    <FieldSelect label="Month" value={value} onChange={(e) => onChange(e.target.value)} className={className}>
      <option value="any">Any month</option>
      {months.map((m) => (
        <option key={m.value} value={m.value}>
          {m.label}
        </option>
      ))}
    </FieldSelect>
  );
}

function SortSelect({
  value,
  onChange,
  className,
}: {
  value: CatalogSort;
  onChange: (sort: CatalogSort) => void;
  className?: string;
}) {
  return (
    <FieldSelect
      label="Sort by"
      value={value}
      onChange={(e) => onChange(e.target.value as CatalogSort)}
      className={className}
    >
      {SORT_OPTIONS.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </FieldSelect>
  );
}
