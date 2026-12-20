import { formatCairoDate, formatEgpFromPiastres } from "@/lib/format";
import type { BookingReview } from "@/lib/api";
import type { Booking, PaymentOption, Piastres, Trip } from "@/types";

export interface SummaryLine {
  label: string;
  amount: Piastres;
}

/** What the booking summary aside and the phone bar show. Face amounts only (PAY-01). */
export interface SummaryData {
  lines: SummaryLine[];
  total: Piastres;
  dueNow: Piastres;
  dueLabel: string;
  /** "Then EGP 5,000 on 15 Jan 2027 and …", or null when nothing is due later. */
  later: string | null;
}

export function unitLabel(trip: Pick<Trip, "priceUnit">): string {
  return trip.priceUnit === "per_student" ? "per student" : "per person";
}

/** "EGP 5,000 on 15 Jan 2027 and EGP 5,000 on 15 Feb 2027" */
export function laterText(items: Array<{ amount: Piastres; dueDate: string }>): string | null {
  if (items.length === 0) return null;
  const parts = items.map((item) => `${formatEgpFromPiastres(item.amount)} on ${formatCairoDate(item.dueDate)}`);
  const joined = parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
  return `Then ${joined}`;
}

/** Payment options the trip allows (DSH-84: at least one is on). */
export function enabledOptions(trip: Trip): PaymentOption[] {
  const options: PaymentOption[] = [];
  if (trip.paymentOptions.deposit && trip.plans.length > 0) options.push("deposit");
  if (trip.paymentOptions.payInFull) options.push("full");
  return options;
}

/**
 * Summary before the booking exists (steps 1–2), from the trip's own prices.
 * Discounts are not applied here: the review step shows the API's totals (GET /bookings/:id/review).
 * Add-ons are counted per traveller and paid with the first installment (DSH-82).
 */
export function estimateSummary(
  trip: Trip,
  travellerCount: number,
  addonIds: string[],
  paymentOption: PaymentOption | null,
  planId: string | null,
): SummaryData {
  const n = Math.max(1, travellerCount);
  const times = n > 1 ? ` × ${n}` : "";
  const lines: SummaryLine[] = [{ label: `Trip, ${unitLabel(trip)}${times}`, amount: trip.price * n }];
  const addons = trip.addons.filter((addon) => addonIds.includes(addon.id));
  for (const addon of addons) lines.push({ label: `${addon.name} (add-on)${times}`, amount: addon.price * n });
  const addonsTotal = addons.reduce((sum, addon) => sum + addon.price * n, 0);
  const total = lines.reduce((sum, line) => sum + line.amount, 0);

  const plan = trip.plans.find((p) => p.id === planId) ?? trip.plans[0];
  const option = paymentOption ?? enabledOptions(trip)[0] ?? "full";
  if (option === "deposit" && plan) {
    return {
      lines,
      total,
      dueNow: plan.deposit * n + addonsTotal,
      dueLabel: "Due today · Deposit",
      later: laterText(plan.installments.map((i) => ({ amount: i.amount * n, dueDate: i.dueDate }))),
    };
  }
  return { lines, total, dueNow: total, dueLabel: "Due today", later: null };
}

/** Summary once the booking exists: the API's review totals (WEB-55) and the booking's own installments. */
export function reviewSummary(review: BookingReview, booking: Booking): SummaryData {
  const lines: SummaryLine[] = review.lines.map((line) => ({ label: line.label, amount: line.amount }));
  if (review.discount > 0) lines.push({ label: "Discount", amount: -review.discount });
  const [next, ...rest] = booking.installments.filter((i) => i.status !== "paid");
  return {
    lines,
    total: review.total,
    dueNow: review.dueNow,
    dueLabel: next ? `Due today · ${next.label}` : "Due today",
    later: laterText(rest.map((i) => ({ amount: i.amount + i.lateFee, dueDate: i.dueDate }))),
  };
}
