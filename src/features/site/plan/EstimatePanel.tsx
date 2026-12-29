"use client";

import { useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatEgpRange } from "@/lib/format";
import type { Destination } from "@/types";
import {
  destinationLabel,
  durationLabel,
  groupLabel,
  monthLabel,
  type MonthOption,
} from "./plan";
import { usePlanStore } from "./planStore";
import { useLiveEstimate, type LiveEstimate } from "./useEstimate";

const REPLY_NOTE =
  "A planner sends the exact price on WhatsApp, usually within 30 minutes.";

function headline(estimate: LiveEstimate): string {
  switch (estimate.kind) {
    case "estimate":
      return formatEgpRange(estimate.low, estimate.high);
    case "on_request":
      return "Priced on request";
    default:
      return "—";
  }
}

function note(estimate: LiveEstimate, students: number): string {
  switch (estimate.kind) {
    case "estimate":
      return `About ${formatEgpRange(estimate.low * students, estimate.high * students)} for ${students} students. ${REPLY_NOTE}`;
    case "on_request":
      return "A planner sends the price on WhatsApp, usually within 30 minutes.";
    case "error":
      return "The estimate isn't available right now. You can still send your request.";
    case "loading":
      return "Working out your estimate…";
    case "empty":
      return "Pick a destination and how long to see an estimate.";
  }
}

interface EstimateProps {
  destinations: Destination[];
  months: MonthOption[];
}

function EstimateBody({ destinations, months }: EstimateProps) {
  const draft = usePlanStore((s) => s.draft);
  const step = usePlanStore((s) => s.step);
  const furthest = usePlanStore((s) => s.furthest);
  const { estimate, extras } = useLiveEstimate();
  const trip = [
    destinationLabel(draft, destinations),
    monthLabel(draft.month, months),
    durationLabel(draft.days),
  ]
    .filter(Boolean)
    .join(" · ");
  // Group size has a default, so show it only once the family has reached that step.
  const reachedGroup = Math.max(step, furthest) >= 3;

  const rows = [
    { label: "School", value: draft.schoolName.trim() },
    { label: "Trip", value: trip },
    { label: "Group", value: reachedGroup ? groupLabel(draft) : "" },
    { label: "Extras", value: extras.map((extra) => extra.name).join(", ") },
  ];

  return (
    <div aria-live="polite">
      <p className="text-sm font-semibold tracking-[0.15em] text-muted uppercase">
        Estimate per student
      </p>
      {estimate.kind === "loading" ? (
        <Skeleton className="mt-3 h-10 w-48" />
      ) : (
        <p className="mt-2 font-display text-3xl font-bold">
          {headline(estimate)}
        </p>
      )}
      <p className="mt-2 text-sm text-muted">
        {note(estimate, draft.students)}
      </p>
      <dl className="mt-5 flex flex-col gap-2.5 border-t border-line pt-5 text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between gap-4">
            <dt className="text-muted">{row.label}</dt>
            <dd className="min-w-0 text-right break-words">
              {row.value || "—"}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** WEB-101: the live estimate, sticky beside the steps on desktop. */
export function EstimatePanel(props: EstimateProps) {
  return (
    <aside
      aria-label="Your estimate"
      className="rounded-card border border-line bg-surface-1 p-5 sm:p-6"
    >
      <EstimateBody {...props} />
    </aside>
  );
}

/**
 * WEB-104: on phones the estimate stays visible in a bar stuck to the bottom of the screen.
 * It is `sticky` inside the page (not `fixed`), so it stops above the footer, and "Details" opens the full panel.
 */
export function EstimateBar(props: EstimateProps) {
  const [open, setOpen] = useState(false);
  const { estimate } = useLiveEstimate();
  return (
    <>
      <div className="sticky bottom-0 z-30 border-t border-line bg-ink/95 backdrop-blur-md lg:hidden">
        <div className="container-page flex items-center justify-between gap-3 py-3">
          <div className="min-w-0">
            <p className="text-sm text-muted">Estimate per student</p>
            <p className="font-display text-lg leading-tight font-bold xs:text-xl">
              {headline(estimate)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="shrink-0 rounded-full px-3 py-2 font-semibold text-yellow hover:underline"
          >
            Details
          </button>
        </div>
      </div>
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title="Your estimate"
        side="bottom"
      >
        <EstimateBody {...props} />
      </Sheet>
    </>
  );
}
