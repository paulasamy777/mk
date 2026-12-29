import type { IsoDate, IsoDateTime, Piastres } from "@/types";

export const CAIRO_TIME_ZONE = "Africa/Cairo";

const egpWhole = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const egpFraction = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * PAY-02: "EGP 14,500" or "EGP 669.50". Input is integer piastres (face price only).
 * Shows decimals only when there are piastres.
 */
export function formatEgpFromPiastres(amount: Piastres): string {
  if (!Number.isInteger(amount)) {
    throw new Error(
      `formatEgpFromPiastres expects integer piastres, got ${amount}`,
    );
  }
  const sign = amount < 0 ? "-" : "";
  const abs = Math.abs(amount);
  const pounds = abs / 100;
  const text =
    abs % 100 === 0 ? egpWhole.format(pounds) : egpFraction.format(pounds);
  return `${sign}EGP ${text}`;
}

/** "EGP 13,200 – 14,900", or one amount when both are the same. */
export function formatEgpRange(low: Piastres, high: Piastres): string {
  if (low === high) return formatEgpFromPiastres(low);
  return `${formatEgpFromPiastres(low)} – ${formatEgpFromPiastres(high).replace("EGP ", "")}`;
}

/** EGP (whole pounds, for form inputs) → integer piastres. */
export function egpToPiastres(egp: number): Piastres {
  return Math.round(egp * 100);
}

/** The small note shown next to every family-facing amount (PAY-01). */
export const FEES_INCLUDED_LABEL = "Fees included";

/** "12 Mar 2027" in Cairo time. Date-only strings are treated as calendar dates. */
export function formatCairoDate(value: IsoDate | IsoDateTime): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: value.length === 10 ? "UTC" : CAIRO_TIME_ZONE,
  }).format(new Date(value.length === 10 ? `${value}T00:00:00Z` : value));
}

/** "12 Mar 2027, 11:59 PM" in Cairo time (booking deadlines, WEB-31). */
export function formatCairoDateTime(value: IsoDateTime): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: CAIRO_TIME_ZONE,
  }).format(new Date(value));
}

/** "12 – 14 Mar" style range used on trip cards. */
export function formatDateRange(start: IsoDate, end: IsoDate): string {
  const s = new Date(`${start}T00:00:00Z`);
  const e = new Date(`${end}T00:00:00Z`);
  const day = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    timeZone: "UTC",
  });
  const dayMonth = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
  if (
    s.getUTCMonth() === e.getUTCMonth() &&
    s.getUTCFullYear() === e.getUTCFullYear()
  ) {
    return `${day.format(s)} – ${dayMonth.format(e)}`;
  }
  return `${dayMonth.format(s)} – ${dayMonth.format(e)}`;
}
