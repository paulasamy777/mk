import type { TripSummary } from "@/types";
import { canBook } from "@/features/site/trip/states";

/**
 * Pure helpers for the home page (WEB-10..14).
 */

/** "Leaving soon" strip: the next bookable trips by departure date. */
export function leavingSoon(trips: TripSummary[], limit = 4): TripSummary[] {
  return trips
    .filter((trip) => canBook(trip))
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .slice(0, limit);
}

const dayOnly = new Intl.DateTimeFormat("en-GB", { day: "numeric", timeZone: "UTC" });
const dayMonth = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/** Short card dates: "12 – 14 Mar", "30 Mar – 2 Apr", "28 Jan". */
export function shortDates(start: string, end: string): string {
  const s = new Date(`${start}T00:00:00Z`);
  const e = new Date(`${end}T00:00:00Z`);
  if (start === end) return dayMonth.format(s);
  if (s.getUTCMonth() === e.getUTCMonth()) return `${dayOnly.format(s)} – ${dayMonth.format(e)}`;
  return `${dayMonth.format(s)} – ${dayMonth.format(e)}`;
}
