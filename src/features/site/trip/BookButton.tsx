"use client";

import { ArrowRight } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Button, ButtonLink, type ButtonSize } from "@/components/ui/Button";
import type { TripSummary } from "@/types";
import { bookHref, canBook, displayState } from "./states";

interface BookButtonProps {
  trip: Pick<TripSummary, "slug" | "bookingState" | "seats">;
  size?: ButtonSize;
  /** Show "Book" instead of "Book a seat" below the xs breakpoint (phone booking bar). */
  compact?: boolean;
  withIcon?: boolean;
  className?: string;
}

/**
 * Book button (WEB-36). Disabled when booking is closed or the trip is sold out; otherwise it
 * hands over to Dev B's booking flow at /book/[slug]/who, carrying the school code from ?school=.
 */
export function BookButton({ trip, size = "md", compact, withIcon, className }: BookButtonProps) {
  const searchParams = useSearchParams();
  const state = displayState(trip);

  if (!canBook(trip)) {
    return (
      <Button variant="secondary" size={size} disabled className={className}>
        {state === "sold_out" ? "Sold out" : "Booking closed"}
      </Button>
    );
  }

  const label = compact ? (
    <>
      <span className="xs:hidden">Book</span>
      <span className="hidden xs:inline">Book a seat</span>
    </>
  ) : (
    "Book a seat"
  );

  return (
    <ButtonLink
      href={bookHref(trip.slug, searchParams.get("school"))}
      size={size}
      className={className}
      iconRight={withIcon ? <ArrowRight aria-hidden="true" className="size-4" /> : undefined}
    >
      {label}
    </ButtonLink>
  );
}
