import { CAIRO_TIME_ZONE } from "@/lib/format";
import type { Booking } from "@/types";

/** YYYY-MM-DD of an instant in Cairo time. */
export function cairoDay(value: number | string | Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: CAIRO_TIME_ZONE }).format(new Date(value));
}

/** Whole calendar days from today to `date` in Cairo (negative once it has passed). */
export function daysUntil(date: string, now: number): number {
  const from = Date.parse(`${cairoDay(now)}T00:00:00Z`);
  const to = Date.parse(`${date.length === 10 ? date : cairoDay(date)}T00:00:00Z`);
  return Math.round((to - from) / 86_400_000);
}

/** "in 41 days", "today", "tomorrow", "3 days ago". */
export function relativeDays(days: number): string {
  if (days === 0) return "today";
  if (days === 1) return "tomorrow";
  if (days === -1) return "yesterday";
  return days > 0 ? `in ${days} days` : `${-days} days ago`;
}

/** Upcoming = not cancelled or expired, and departure is today or later in Cairo. */
export function isUpcoming(booking: Booking, now: number): boolean {
  if (booking.status === "cancelled" || booking.status === "expired") return false;
  return daysUntil(booking.departureAt, now) >= 0;
}

export function cairoTime(value: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: CAIRO_TIME_ZONE,
  }).format(new Date(value));
}
