"use client";

import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import type { Booking } from "@/types";
import { tripDatesLabel } from "../booking/tripDates";
import { useNow } from "../booking/useNow";
import { cairoTime, daysUntil } from "./dates";

const STATUS_LABEL: Record<Booking["status"], string> = {
  held: "Awaiting payment",
  confirmed: "Confirmed",
  cancelled: "Cancelled",
  expired: "Hold ran out",
};

/** WEB-70: countdown to departure in Cairo time. Numbers use tabular figures so nothing shifts. */
export function TripHero({ booking }: { booking: Booking }) {
  const now = useNow(60_000);
  const days = now === null ? null : daysUntil(booking.departureAt, now);
  const travellers = booking.travellers.map((t) => t.fullName).join(", ");
  const dates = tripDatesLabel(booking.startDate, booking.endDate);
  const active = booking.status === "held" || booking.status === "confirmed";

  return (
    <section
      aria-label={`${booking.tripName} countdown`}
      className="relative overflow-hidden rounded-card border border-line bg-surface-1 bg-linear-to-br from-surface-2 to-ink p-5 sm:p-10"
    >
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          {active && days !== null && days >= 0 ? (
            <p
              className="flex flex-wrap items-baseline gap-x-3"
              aria-live="off"
            >
              <span className="font-display text-7xl leading-none font-bold text-yellow tabular-nums sm:text-9xl">
                {days}
              </span>
              <span className="font-display text-2xl font-bold">
                {days === 0
                  ? "Today's the day"
                  : days === 1
                    ? "day to go"
                    : "days to go"}
              </span>
            </p>
          ) : active && days === null ? (
            <span className="block h-18 sm:h-32" aria-hidden="true" />
          ) : (
            <Badge tone="muted">{STATUS_LABEL[booking.status]}</Badge>
          )}
          <h2 className="mt-4 text-3xl break-words sm:text-5xl">
            {booking.tripName}
          </h2>
          <p className="mt-2 text-sm break-words text-muted sm:text-base">
            {[
              travellers,
              dates,
              booking.hasDepartureTime
                ? `leaves ${cairoTime(booking.departureAt)}`
                : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        {booking.status === "confirmed" ? (
          <ButtonLink
            href={`/booking/${booking.code}`}
            size="lg"
            className="w-full shrink-0 sm:w-auto"
            iconRight={<ArrowRight aria-hidden="true" className="size-5" />}
          >
            Boarding pass
          </ButtonLink>
        ) : booking.status === "held" ? (
          <Badge tone="yellow" className="self-start sm:self-end">
            {STATUS_LABEL.held}
          </Badge>
        ) : null}
      </div>
    </section>
  );
}
