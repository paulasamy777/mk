"use client";

import { ImageIcon } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { FEES_INCLUDED_LABEL, formatEgpFromPiastres } from "@/lib/format";
import { isRemoteImage } from "@/features/site/catalog/catalog";
import type { TripSummary } from "@/types";
import type { SummaryData } from "./pricing";
import { tripDatesLabel } from "./tripDates";

function Cover({ trip }: { trip: TripSummary }) {
  const src = trip.coverImage.src;
  if (src) {
    return (
      <Image
        src={src}
        alt={trip.coverImage.alt}
        width={68}
        height={68}
        unoptimized={isRemoteImage(src)}
        className="size-17 shrink-0 rounded-xl object-cover"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-17 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-muted"
    >
      <ImageIcon className="size-6" />
    </span>
  );
}

function SummaryBody({ trip, data }: { trip: TripSummary; data: SummaryData }) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-start gap-4">
        <Cover trip={trip} />
        <div className="min-w-0">
          <p className="font-display text-lg font-bold break-words">
            {trip.name}
          </p>
          <p className="mt-1 text-sm text-muted">
            {tripDatesLabel(trip.startDate, trip.endDate)}
          </p>
        </div>
      </div>
      <dl className="flex flex-col gap-3 border-t border-line pt-5 text-sm">
        {data.lines.map((line) => (
          <div key={line.label} className="flex justify-between gap-4">
            <dt className="min-w-0 break-words text-muted">{line.label}</dt>
            <dd className="shrink-0 tabular-nums">
              {formatEgpFromPiastres(line.amount)}
            </dd>
          </div>
        ))}
        <div className="flex justify-between gap-4 font-semibold">
          <dt>Total</dt>
          <dd className="shrink-0 tabular-nums">
            {formatEgpFromPiastres(data.total)}
          </dd>
        </div>
      </dl>
      <div className="rounded-xl border border-yellow/60 bg-yellow/10 p-4 text-sm">
        <div className="flex justify-between gap-4 font-semibold">
          <span className="min-w-0">{data.dueLabel}</span>
          <span className="shrink-0 tabular-nums">
            {formatEgpFromPiastres(data.dueNow)}
          </span>
        </div>
        {data.later ? <p className="mt-1 text-muted">{data.later}</p> : null}
        <p className="mt-2 text-xs text-muted">{FEES_INCLUDED_LABEL}</p>
      </div>
    </div>
  );
}

/** Booking aside (designs 04–08): sticky card on desktop, "Due today" bar + sheet on phones. */
export function BookingSummary({
  trip,
  data,
}: {
  trip: TripSummary;
  data: SummaryData;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <aside aria-label="Booking summary" className="hidden lg:block">
        <div className="sticky top-28 rounded-card border border-line bg-surface-1 p-6">
          <SummaryBody trip={trip} data={data} />
        </div>
      </aside>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ink/95 backdrop-blur-md lg:hidden">
        <div className="container-page flex items-center justify-between gap-4 py-3">
          <div className="min-w-0">
            <p className="text-sm text-muted">Due today</p>
            <p className="font-display text-2xl font-bold tabular-nums">
              {formatEgpFromPiastres(data.dueNow)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="shrink-0 rounded-full px-3 py-2 font-semibold text-yellow hover:bg-surface-2"
          >
            See summary
          </button>
        </div>
      </div>
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title="Booking summary"
        side="bottom"
      >
        <SummaryBody trip={trip} data={data} />
      </Sheet>
    </>
  );
}
