import { env } from "@/lib/env";
import { CAIRO_TIME_ZONE } from "@/lib/format";
import type { IsoDate, IsoDateTime, Piastres, TripSummary } from "@/types";
import { canBook, spotsLeftLabel } from "../trip/states";

/**
 * Pure helpers for the /trips catalog (WEB-20..26). No React here, so they are easy to test.
 */

export type TripType = "all" | "desert" | "sea" | "day" | "seniors";
export type CatalogSort = "soonest" | "price_asc" | "price_desc";

export const TRIP_TYPES: Array<{ value: TripType; label: string }> = [
  { value: "all", label: "All trips" },
  { value: "desert", label: "Desert" },
  { value: "sea", label: "Sea" },
  { value: "day", label: "Day trips" },
  { value: "seniors", label: "Seniors" },
];

export const SORT_OPTIONS: Array<{ value: CatalogSort; label: string }> = [
  { value: "soonest", label: "Soonest first" },
  { value: "price_asc", label: "Price, low to high" },
  { value: "price_desc", label: "Price, high to low" },
];

export interface CatalogFilters {
  type: TripType;
  /** "YYYY-MM" or "any". */
  month: string;
  sort: CatalogSort;
  /** Destination id or null. Set from the "By destination" tiles. */
  destination: string | null;
}

export const DEFAULT_FILTERS: CatalogFilters = {
  type: "all",
  month: "any",
  sort: "soonest",
  destination: null,
};

const DESERT_DESTINATIONS = new Set(["fayoum"]);
const SEA_DESTINATIONS = new Set(["ain-sokhna", "ras-sudr"]);

const DAY_MS = 24 * 60 * 60 * 1000;

/** Number of calendar days a trip runs, counting both ends (a day trip is 1). */
export function tripDays(trip: Pick<TripSummary, "startDate" | "endDate">): number {
  const start = Date.parse(`${trip.startDate}T00:00:00Z`);
  const end = Date.parse(`${trip.endDate}T00:00:00Z`);
  return Math.max(1, Math.round((end - start) / DAY_MS) + 1);
}

/** "Day trip" or "3 days". */
export function formatTripLength(trip: Pick<TripSummary, "startDate" | "endDate">): string {
  const days = tripDays(trip);
  return days === 1 ? "Day trip" : `${days} days`;
}

/**
 * The type a trip is listed under in the type switch.
 *
 * TEMPORARY: GET /trips does not return a trip type yet, so it is derived here
 * (1 day = Day trip, "senior" in the name = Seniors, otherwise by destination).
 * Replace with the API field once `category` is added to TripSummary in a shared PR.
 */
export function tripType(trip: Pick<TripSummary, "startDate" | "endDate" | "name" | "slug" | "destination">):
  | Exclude<TripType, "all">
  | null {
  if (tripDays(trip) === 1) return "day";
  if (/senior/i.test(trip.name) || /senior/i.test(trip.slug)) return "seniors";
  if (DESERT_DESTINATIONS.has(trip.destination.id)) return "desert";
  if (SEA_DESTINATIONS.has(trip.destination.id)) return "sea";
  return null;
}

export function tripTypeLabel(type: Exclude<TripType, "all"> | null): string | null {
  if (!type) return null;
  if (type === "day") return "Day trip";
  return TRIP_TYPES.find((t) => t.value === type)?.label ?? null;
}

/** Seats-left badge text, only when the trip's switch is on and seats remain (WEB-36). */
/** Kept for existing imports; the one rule lives in trip/states (positive `left` wins over a stale flag). */
export const seatsLeftLabel = spotsLeftLabel;

function monthKey(date: IsoDate): string {
  return date.slice(0, 7);
}

/** Months that have at least one trip, as select options ("2027-03" → "March 2027"). */
export function monthOptions(trips: TripSummary[]): Array<{ value: string; label: string }> {
  const keys = Array.from(new Set(trips.map((t) => monthKey(t.startDate)))).sort();
  const fmt = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
  return keys.map((key) => ({ value: key, label: fmt.format(new Date(`${key}-01T00:00:00Z`)) }));
}

export function applyFilters(trips: TripSummary[], filters: CatalogFilters): TripSummary[] {
  const result = trips.filter((trip) => {
    if (filters.type !== "all" && tripType(trip) !== filters.type) return false;
    if (filters.month !== "any" && monthKey(trip.startDate) !== filters.month) return false;
    if (filters.destination && trip.destination.id !== filters.destination) return false;
    return true;
  });
  return result.sort((a, b) => {
    if (filters.sort === "price_asc") return a.price - b.price;
    if (filters.sort === "price_desc") return b.price - a.price;
    return a.startDate.localeCompare(b.startDate);
  });
}

export function isFiltered(filters: CatalogFilters): boolean {
  return (
    filters.type !== DEFAULT_FILTERS.type ||
    filters.month !== DEFAULT_FILTERS.month ||
    filters.destination !== DEFAULT_FILTERS.destination
  );
}

export interface DestinationGroup {
  destination: TripSummary["destination"];
  count: number;
  fromPrice: Piastres;
}

/**
 * "By destination" tiles: one per destination with a bookable trip (open or closing soon),
 * with the cheapest face price shown as "from". Closed and sold-out trips are not counted.
 */
export function groupByDestination(trips: TripSummary[]): DestinationGroup[] {
  const groups = new Map<string, DestinationGroup>();
  for (const trip of trips) {
    // Same seat-aware rule as the cards and trip page (WEB-36), not the raw API state.
    if (!canBook(trip)) continue;
    const existing = groups.get(trip.destination.id);
    if (existing) {
      existing.count += 1;
      existing.fromPrice = Math.min(existing.fromPrice, trip.price);
    } else {
      groups.set(trip.destination.id, { destination: trip.destination, count: 1, fromPrice: trip.price });
    }
  }
  return Array.from(groups.values());
}

const dayMonthYear = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const weekdayDayMonthYear = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const dayOnly = new Intl.DateTimeFormat("en-GB", { day: "numeric", timeZone: "UTC" });
const dayMonth = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/** Card dates: "Thu 28 Jan 2027", "12 – 14 Mar 2027", "30 Mar – 2 Apr 2027". */
export function formatCardDates(start: IsoDate, end: IsoDate): string {
  const s = new Date(`${start}T00:00:00Z`);
  const e = new Date(`${end}T00:00:00Z`);
  if (start === end) return weekdayDayMonthYear.format(s).replace(",", "");
  if (s.getUTCFullYear() !== e.getUTCFullYear()) return `${dayMonthYear.format(s)} – ${dayMonthYear.format(e)}`;
  if (s.getUTCMonth() === e.getUTCMonth()) return `${dayOnly.format(s)} – ${dayMonthYear.format(e)}`;
  return `${dayMonth.format(s)} – ${dayMonthYear.format(e)}`;
}

const cairoDayMonth = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: CAIRO_TIME_ZONE,
});

/** "Sign-ups close 20 Feb", in Cairo time. */
export function formatSignupsClose(deadline: IsoDateTime): string {
  return `Sign-ups close ${cairoDayMonth.format(new Date(deadline))}`;
}

/**
 * Photos of the API go through Next's image optimizer, which next.config allows for that host only.
 * Any other host, and a photo on this computer while developing, is shown as it is.
 */
export function isRemoteImage(src: string): boolean {
  if (!/^https?:\/\//i.test(src)) return false;
  const { origin, hostname } = new URL(src);
  return origin !== new URL(env.apiUrl).origin || hostname === "localhost";
}
