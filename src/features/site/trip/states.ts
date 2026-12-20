import type { BadgeTone } from "@/components/ui/Badge";
import type { TripBookingState, TripSummary } from "@/types";

/**
 * Booking states for trip pages and cards (WEB-36): open, closing soon, booking closed, sold out.
 * There is no waitlist state.
 */

/**
 * WEB-36: "A trip must never show sold out while seats remain."
 * Sold out needs the API's sold-out flag AND no seats left. When the seat count is hidden
 * (`left` is null because the spots-left switch is off) the API's `soldOut` flag decides.
 */
export function isSoldOut(trip: Pick<TripSummary, "bookingState" | "seats">): boolean {
  const flagged = trip.bookingState === "sold_out" || trip.seats.soldOut;
  if (!flagged) return false;
  return trip.seats.left === null ? trip.seats.soldOut : trip.seats.left <= 0;
}

/**
 * The state the website shows. A "sold_out" from the API while seats remain is shown as open,
 * never as sold out; the booking API still has the final say when the family books.
 */
export function displayState(trip: Pick<TripSummary, "bookingState" | "seats">): TripBookingState {
  if (isSoldOut(trip)) return "sold_out";
  if (trip.bookingState === "sold_out") return "open";
  return trip.bookingState;
}

export function canBook(trip: Pick<TripSummary, "bookingState" | "seats">): boolean {
  const state = displayState(trip);
  return state === "open" || state === "closing_soon";
}

export const STATE_BADGE: Record<TripBookingState, { label: string; tone: BadgeTone }> = {
  open: { label: "Open for booking", tone: "success" },
  closing_soon: { label: "Closing soon", tone: "yellow" },
  closed: { label: "Booking closed", tone: "muted" },
  sold_out: { label: "Sold out", tone: "error" },
};

/** Why Book is disabled, shown under the disabled button. */
export function unavailableMessage(state: TripBookingState): string | null {
  if (state === "closed") return "Booking for this trip has closed.";
  if (state === "sold_out") return "Every seat is taken. There is no waitlist.";
  return null;
}

/**
 * Spots left, only when the trip's switch is on and seats remain (WEB-36). Never on home cards (WEB-13).
 */
export function spotsLeftLabel(seats: TripSummary["seats"]): string | null {
  if (!seats.showSpotsLeft || seats.left === null || seats.left <= 0) return null;
  return seats.left === 1 ? "1 seat left" : `${seats.left} seats left`;
}

/**
 * Dev B's booking flow starts at /book/[slug]/who. An unlocked school code rides along
 * as ?code= so school and grade can be filled from it (WEB-50).
 */
export function bookHref(slug: string, schoolCode?: string | null): string {
  const base = `/book/${encodeURIComponent(slug)}/who`;
  return schoolCode ? `${base}?code=${encodeURIComponent(schoolCode)}` : base;
}
