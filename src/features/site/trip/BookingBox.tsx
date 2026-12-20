import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { FEES_INCLUDED_LABEL, formatCairoDateTime, formatEgpFromPiastres } from "@/lib/format";
import type { Trip } from "@/types";
import { formatCardDates } from "@/features/site/catalog/catalog";
import { BookButton } from "./BookButton";
import { displayState, spotsLeftLabel, unavailableMessage } from "./states";
import { TripStateBadge } from "./TripStateBadge";
import { payInFullOffer, planPaymentCount, priceUnitLabel } from "./trip";

interface BookingBoxProps {
  trip: Trip;
  /** GET /site whatsappUrl. Falls back to /contact when WhatsApp isn't configured (WEB-06). */
  whatsappUrl: string | null;
}

/**
 * WEB-31: the booking box that stays in reach. Sticky in the side column on desktop;
 * on phones the same price and Book button sit in a bar fixed to the bottom of the screen.
 */
export function BookingBox({ trip, whatsappUrl }: BookingBoxProps) {
  const offer = payInFullOffer(trip);
  const plans = trip.paymentOptions.deposit ? trip.plans : [];
  // The box is a summary: show the plan with the smallest deposit and point to the rest.
  const plan = plans.reduce<Trip["plans"][number] | undefined>(
    (best, p) => (!best || p.deposit < best.deposit ? p : best),
    undefined,
  );
  const otherPlans = plans.length - 1;
  const unit = priceUnitLabel(trip.priceUnit);
  const state = displayState(trip);
  const spots = state === "sold_out" || state === "closed" ? null : spotsLeftLabel(trip.seats);
  const unavailable = unavailableMessage(state);

  return (
    <aside aria-label="Book this trip" className="rounded-card border border-line bg-surface-1 p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <TripStateBadge trip={trip} />
        {spots ? <span className="text-sm font-semibold text-yellow">{spots}</span> : null}
      </div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <p className="font-display text-4xl font-bold">{formatEgpFromPiastres(trip.price)}</p>
        <p className="text-sm text-muted">{unit}</p>
      </div>
      <p className="mt-1 text-sm text-muted">
        {FEES_INCLUDED_LABEL} · {formatCardDates(trip.startDate, trip.endDate)}
      </p>

      <ul className="mt-5 flex flex-col gap-2.5 border-t border-line pt-5 text-sm">
        {trip.paymentOptions.payInFull ? (
          <li className="flex items-start justify-between gap-3">
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-yellow" />
              Pay in full
            </span>
            <span className="text-right">
              {offer ? (
                <>
                  <span className="font-semibold">{formatEgpFromPiastres(offer.price)}</span>
                  <span className="block text-success">Save {formatEgpFromPiastres(offer.saving)}</span>
                </>
              ) : (
                <span className="font-semibold">{formatEgpFromPiastres(trip.price)}</span>
              )}
            </span>
          </li>
        ) : null}
        {plan ? (
          <li className="flex items-start justify-between gap-3">
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-muted" />
              Deposit, then {planPaymentCount(plan) - 1}{" "}
              {planPaymentCount(plan) - 1 === 1 ? "installment" : "installments"}
            </span>
            <span className="text-right">
              <span className="font-semibold">{formatEgpFromPiastres(plan.deposit)}</span>
              <span className="block text-muted">today</span>
            </span>
          </li>
        ) : null}
        {otherPlans > 0 ? (
          <li className="text-muted">
            <a href="#payment" className="underline-offset-2 hover:text-text hover:underline">
              {otherPlans === 1 ? "1 more installment plan" : `${otherPlans} more installment plans`} in Payment
            </a>
          </li>
        ) : null}
      </ul>

      <Suspense fallback={<div className="mt-6 h-14 w-full rounded-full bg-surface-2" />}>
        <BookButton trip={trip} size="lg" withIcon className="mt-6 w-full" />
      </Suspense>

      <p className="mt-3 text-center text-sm text-muted">
        {unavailable ?? `Sign-ups close ${formatCairoDateTime(trip.bookingDeadline)} (Cairo time)`}
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-sm">
        <span className="flex items-center gap-2 text-muted">
          <MessageCircle aria-hidden="true" className="size-4" />
          Questions first?
        </span>
        {whatsappUrl ? (
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-yellow hover:underline">
            WhatsApp a planner
          </a>
        ) : (
          <Link href="/contact" className="font-semibold text-yellow hover:underline">
            Talk to a planner
          </Link>
        )}
      </div>
    </aside>
  );
}

/**
 * Phone version of the booking box (03-Trip-Page phone design). It is `sticky` at the end of the
 * page content rather than `fixed`, so it stays on screen while reading and then stops above the footer.
 */
export function BookingBar({ trip }: { trip: Trip }) {
  const reason = unavailableMessage(displayState(trip));
  return (
    <div className="sticky bottom-0 z-30 border-t border-line bg-ink/95 backdrop-blur-md lg:hidden">
      {/* Phones get the same reason as the desktop box when Book is disabled. */}
      {reason ? <p className="container-page pt-3 text-sm text-muted">{reason}</p> : null}
      <div className="container-page flex items-center justify-between gap-3 py-3">
        <div className="min-w-0">
          <p className="font-display text-xl font-bold">{formatEgpFromPiastres(trip.price)}</p>
          <p className="text-sm text-muted">
            {priceUnitLabel(trip.priceUnit)} · {FEES_INCLUDED_LABEL}
          </p>
        </div>
        {/* Short label on the narrowest phones so price, unit and "Fees included" stay readable. */}
        <Suspense fallback={<div className="h-11 w-24 shrink-0 rounded-full bg-surface-2" />}>
          <BookButton trip={trip} compact className="shrink-0" />
        </Suspense>
      </div>
    </div>
  );
}
