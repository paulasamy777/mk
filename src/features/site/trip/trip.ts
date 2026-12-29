import { formatCairoDate, formatEgpFromPiastres } from "@/lib/format";
import type {
  CancellationTier,
  IsoDate,
  LateFeeRule,
  PaymentPlan,
  Piastres,
  PriceUnit,
  Trip,
  TripDiscounts,
} from "@/types";

/**
 * Pure helpers for the trip page (WEB-30..37). No React here, so every rule is easy to test.
 */

/** WEB-32: "per student" on school trips, "per person" on open trips. */
export function priceUnitLabel(unit: PriceUnit): string {
  return unit === "per_student" ? "per student" : "per person";
}

/** "Total per student" / "Total per person". */
export function totalLabel(unit: PriceUnit): string {
  return unit === "per_student" ? "Total per student" : "Total per person";
}

/** Value of a discount rule against a price, in integer piastres (never float money, golden rule 5). */
export function discountAmount(
  rule: { kind: "percent" | "fixed"; value: number },
  price: Piastres,
): Piastres {
  if (rule.kind === "fixed") return Math.min(rule.value, price);
  return Math.round((price * rule.value) / 100);
}

/** WEB-34: pay-in-full price and saving, or null when the trip has no pay-in-full discount. */
export function payInFullOffer(
  trip: Pick<Trip, "price" | "discounts" | "paymentOptions">,
): { price: Piastres; saving: Piastres } | null {
  if (!trip.paymentOptions.payInFull || !trip.discounts.payInFull) return null;
  const saving = discountAmount(trip.discounts.payInFull, trip.price);
  if (saving <= 0) return null;
  return { price: trip.price - saving, saving };
}

/** WEB-34: the sibling discount, explained once, from the second traveller. */
export function siblingDiscountText(
  discounts: TripDiscounts,
  hasPayInFull: boolean,
): string | null {
  const sibling = discounts.sibling;
  if (!sibling) return null;
  const value =
    sibling.kind === "percent"
      ? `${sibling.value}%`
      : formatEgpFromPiastres(sibling.value);
  const stack =
    hasPayInFull && discounts.payInFull
      ? sibling.stacksWithPayInFull
        ? " It adds to the pay-in-full discount."
        : " It isn't combined with the pay-in-full discount."
      : "";
  return `Booking siblings? From the second traveller, each one saves ${value}.${stack}`;
}

/** Sum of a plan: deposit plus every installment. */
export function planTotal(plan: PaymentPlan): Piastres {
  return (
    plan.deposit + plan.installments.reduce((sum, row) => sum + row.amount, 0)
  );
}

/** Number of payments in a plan, the deposit included ("Pay in 3"). */
export function planPaymentCount(plan: PaymentPlan): number {
  return plan.installments.length + 1;
}

function afterDue(graceDays: number): string {
  if (graceDays <= 0) return "after its due date";
  return graceDays === 1
    ? "more than 1 day after its due date"
    : `more than ${graceDays} days after its due date`;
}

/**
 * WEB-33: the late-fee rule in plain words, or null when the trip has none.
 * This is the trip's own late fee, never a card fee (PAY-01).
 */
export function lateFeeText(rule: LateFeeRule): string | null {
  switch (rule.kind) {
    case "none":
      return null;
    case "fixed":
      return `If an installment is paid ${afterDue(rule.graceDays)}, a one-time fee of ${formatEgpFromPiastres(rule.amount)} is added.`;
    case "percentage": {
      const cap =
        rule.cap !== null ? `, up to ${formatEgpFromPiastres(rule.cap)}` : "";
      return `If an installment is paid ${afterDue(rule.graceDays)}, ${rule.percent}% of that installment is added${cap}.`;
    }
    case "growing": {
      const cap =
        rule.cap !== null
          ? `, up to ${formatEgpFromPiastres(rule.cap)} per installment`
          : "";
      return `If an installment is paid ${afterDue(rule.graceDays)}, ${formatEgpFromPiastres(rule.initial)} is added, then ${formatEgpFromPiastres(rule.amount)} for every ${rule.per} it stays unpaid${cap}.`;
    }
  }
}

const DAY_MS = 24 * 60 * 60 * 1000;

function shiftDate(date: IsoDate, days: number): IsoDate {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS)
    .toISOString()
    .slice(0, 10);
}

export interface RefundRow {
  /** "Until 10 Feb 2027", "11 – 26 Feb 2027", "From 27 Feb 2027". */
  when: string;
  /** "30+ days before departure". */
  hint: string;
  refundPercent: number;
  /** "Full refund", "50% refund", "No refund". */
  refund: string;
}

function refundLabel(percent: number): string {
  if (percent >= 100) return "Full refund";
  if (percent <= 0) return "No refund";
  return `${percent}% refund`;
}

/**
 * WEB-35: date-based refund tiers as rows with real dates.
 * A tier applies when cancelling at least `minDaysBeforeDeparture` days before the start date.
 */
export function refundRows(
  tiers: CancellationTier[],
  startDate: IsoDate,
): RefundRow[] {
  const sorted = [...tiers].sort(
    (a, b) => b.minDaysBeforeDeparture - a.minDaysBeforeDeparture,
  );
  // A tier only covers cancellations at least N days out. If the smallest N is above zero, the days
  // after it are covered by no tier, which means no refund: show that row so the policy has no gap.
  const smallest = sorted[sorted.length - 1];
  if (smallest && smallest.minDaysBeforeDeparture > 0) {
    sorted.push({ ...smallest, minDaysBeforeDeparture: 0, refundPercent: 0 });
  }
  return sorted.map((tier, index) => {
    const lastDay = shiftDate(startDate, -tier.minDaysBeforeDeparture);
    const previous = sorted[index - 1];
    const firstDay = previous
      ? shiftDate(startDate, -previous.minDaysBeforeDeparture + 1)
      : null;
    const isLast =
      index === sorted.length - 1 && tier.minDaysBeforeDeparture === 0;

    let when: string;
    if (!firstDay) when = `Until ${formatCairoDate(lastDay)}`;
    else if (isLast) when = `From ${formatCairoDate(firstDay)}`;
    else if (firstDay === lastDay) when = formatCairoDate(firstDay);
    else when = `${formatCairoDate(firstDay)} – ${formatCairoDate(lastDay)}`;

    let hint: string;
    if (!previous)
      hint = `${tier.minDaysBeforeDeparture}+ days before departure`;
    else if (tier.minDaysBeforeDeparture === 0)
      hint = `Less than ${previous.minDaysBeforeDeparture} days before`;
    else
      hint = `${tier.minDaysBeforeDeparture} to ${previous.minDaysBeforeDeparture - 1} days before`;

    return {
      when,
      hint,
      refundPercent: tier.refundPercent,
      refund: refundLabel(tier.refundPercent),
    };
  });
}

export interface HowToBookStep {
  title: string;
  detail: string;
}

/**
 * WEB-30 "How to book", adapted per trip type (WEB-32): school trips ask for school and grade
 * and show the permission requirement; open trips skip the school fields.
 */
export function howToBookSteps(
  trip: Pick<
    Trip,
    "priceUnit" | "requireGuardian" | "documents" | "paymentOptions" | "plans"
  >,
): HowToBookStep[] {
  const isSchool = trip.priceUnit === "per_student";
  const steps: HowToBookStep[] = [
    {
      title: "Fill in the details",
      detail: isSchool
        ? "Traveller, school and grade. About 3 minutes."
        : "Who is going. About 3 minutes.",
    },
    {
      title: "Sign the permission slip",
      detail: trip.requireGuardian
        ? "Type your full name. A parent or guardian also signs by WhatsApp."
        : "Type your full name.",
    },
  ];

  const hasPlans = trip.paymentOptions.deposit && trip.plans.length > 0;
  steps.push({
    title:
      hasPlans && !trip.paymentOptions.payInFull
        ? "Pay the deposit"
        : hasPlans
          ? "Pay the deposit or in full"
          : "Pay in full",
    detail: "By card. Your seat is held while you pay.",
  });

  if (trip.documents.required) {
    steps.push({
      title: trip.documents.deadline
        ? `Upload ID by ${formatCairoDate(trip.documents.deadline)}`
        : "Upload ID",
      detail: "From your account, after booking.",
    });
  }
  return steps;
}

/** Ids and titles of the numbered sections, in SRS order (WEB-30). */
export const TRIP_SECTIONS = [
  { id: "overview", title: "Overview" },
  { id: "how-to-book", title: "How to book" },
  { id: "itinerary", title: "Itinerary" },
  { id: "transport-and-stay", title: "Transport and stay" },
  { id: "payment", title: "Payment" },
  { id: "cancellation", title: "Cancellation" },
  { id: "important-info", title: "Important info" },
  { id: "included", title: "Included / Not included" },
  { id: "updates", title: "Updates" },
] as const;

export type TripSectionId = (typeof TRIP_SECTIONS)[number]["id"];

/** "01", "02" ... for a section id. */
export function sectionNumber(id: TripSectionId): string {
  return String(TRIP_SECTIONS.findIndex((s) => s.id === id) + 1).padStart(
    2,
    "0",
  );
}

/** "Lunch, dinner" from a meals list. */
export function formatMeals(meals: Trip["itinerary"][number]["meals"]): string {
  if (meals.length === 0) return "No meals";
  const text = meals.join(", ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "Day 1 · Fri 12 Mar" from the trip start date and a 1-based day number. */
export function itineraryDayLabel(startDate: IsoDate, day: number): string {
  const date = new Date(
    Date.parse(`${startDate}T00:00:00Z`) + (day - 1) * DAY_MS,
  );
  const text = new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  })
    .format(date)
    .replace(",", "");
  return `Day ${day} · ${text}`;
}

/** "Fri 15 Jan 2027" for installment due dates. */
export function formatDueDate(date: IsoDate): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  })
    .format(new Date(`${date}T00:00:00Z`))
    .replace(",", "");
}

/** "Day trip" or "3 days, 2 nights". */
export function tripLengthLong(
  trip: Pick<Trip, "startDate" | "endDate">,
): string {
  const days = Math.max(
    1,
    Math.round(
      (Date.parse(`${trip.endDate}T00:00:00Z`) -
        Date.parse(`${trip.startDate}T00:00:00Z`)) /
        DAY_MS,
    ) + 1,
  );
  if (days === 1) return "Day trip";
  const nights = days - 1;
  return `${days} days, ${nights} ${nights === 1 ? "night" : "nights"}`;
}
