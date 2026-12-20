import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/cn";
import type { TripSummary } from "@/types";
import { displayState, STATE_BADGE } from "./states";

/** WEB-36 status badge: Open for booking, Closing soon, Booking closed, Sold out. */
export function TripStateBadge({
  trip,
  className,
}: {
  trip: Pick<TripSummary, "bookingState" | "seats">;
  className?: string;
}) {
  const { label, tone } = STATE_BADGE[displayState(trip)];
  return (
    <Badge tone={tone} className={cn("px-3 py-1 text-sm", className)}>
      {label}
    </Badge>
  );
}
