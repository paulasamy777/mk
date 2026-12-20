"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { api, getErrorMessage, queryKeys } from "@/lib/api";
import { FEES_INCLUDED_LABEL, formatCairoDate, formatEgpFromPiastres } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { Booking, PaySettle, Trip } from "@/types";
import { CheckCard } from "../forms/CheckCard";
import { FormAlert } from "../forms/FormAlert";
import { lateFeeText } from "../payment/lateFeeText";
import { ShareLinkButton } from "./ShareLinkButton";

function SectionHeading({ children }: { children: string }) {
  return <h3 className="font-sans text-xs font-semibold tracking-[0.2em] text-muted uppercase">{children}</h3>;
}

/** "Full refund 30 days or more before departure, 50% from 14 days, no refund after that." (WEB-35) */
export function cancellationText(trip: Pick<Trip, "cancellationTiers">): string | null {
  const tiers = [...trip.cancellationTiers].sort((a, b) => b.minDaysBeforeDeparture - a.minDaysBeforeDeparture);
  if (tiers.length === 0) return null;
  // Each tier covers its own range, up to the day before the next higher tier starts, so ranges never overlap.
  const parts = tiers.map((tier, i) => {
    const refund =
      tier.refundPercent === 100
        ? "full refund"
        : tier.refundPercent === 0
          ? "no refund"
          : `${tier.refundPercent}% refund`;
    const above = i > 0 ? tiers[i - 1].minDaysBeforeDeparture : null;
    if (above === null) return `${refund} ${tier.minDaysBeforeDeparture} or more days before departure`;
    if (tier.minDaysBeforeDeparture === 0) return `${refund} under ${above} days`;
    const top = above - 1;
    return top === tier.minDaysBeforeDeparture
      ? `${refund} ${top} days before`
      : `${refund} ${tier.minDaysBeforeDeparture}–${top} days before`;
  });
  const text = parts.join(", ");
  return `Cancellation: ${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
}

export interface PayIntent {
  settle: PaySettle;
  amount: number;
}

interface StepReviewPayProps {
  trip: Trip;
  booking: Booking;
  holdExpired: boolean;
  paying: boolean;
  payError: unknown;
  onGoToSlip: () => void;
  onPay: (intent: PayIntent) => void;
}

/**
 * WEB-55, WEB-56, PAY-01..06 step 4: travellers, add-ons, the plan with due dates, discounts and the total
 * due now from GET /bookings/:id/review. No payment method choice: one "Pay EGP X" button to Paymob.
 */
export function StepReviewPay({ trip, booking, holdExpired, paying, payError, onGoToSlip, onPay }: StepReviewPayProps) {
  const [agreed, setAgreed] = useState(false);
  const [checking, setChecking] = useState(false);
  const [amountChanged, setAmountChanged] = useState(false);
  const [agreeError, setAgreeError] = useState<string | undefined>();
  const review = useQuery({
    queryKey: queryKeys.bookings.review(booking.id),
    queryFn: () => api.bookings.review(booking.id),
  });

  if (review.isPending) return <Skeleton className="h-80 w-full" />;
  if (review.isError) return <ErrorState error={review.error} onRetry={() => void review.refetch()} />;

  const { permission } = booking;
  const awaitingGuardian = permission.status === "awaiting_guardian";
  const awaitingBooker = permission.status === "awaiting_booker";
  const settle: PaySettle = booking.paymentOption === "full" ? "balance" : "next";
  const lateFee = lateFeeText(trip.lateFee);
  const cancellation = cancellationText(trip);
  const closed = booking.status !== "held" && booking.status !== "confirmed";
  const blocked = awaitingGuardian || awaitingBooker || holdExpired || closed;

  return (
    <div className="flex flex-col gap-7">
      <section className="flex flex-col gap-3">
        <SectionHeading>Travellers</SectionHeading>
        <ul className="flex flex-col gap-1">
          {booking.travellers.map((t) => (
            <li key={t.id} className="break-words">
              {t.fullName}
              {t.grade ? <span className="text-muted"> · {t.grade}</span> : null}
            </li>
          ))}
        </ul>
      </section>

      {booking.addons.length > 0 ? (
        <section className="flex flex-col gap-3">
          <SectionHeading>Add-ons</SectionHeading>
          <ul className="flex flex-col gap-2">
            {booking.addons.map((addon) => (
              <li
                key={addon.id}
                className="flex justify-between gap-4 rounded-xl border border-line bg-surface-2 px-4 py-3"
              >
                <span className="min-w-0 break-words">
                  {addon.name}
                  {booking.travellers.length > 1 ? (
                    <span className="text-muted">
                      {" "}
                      · {formatEgpFromPiastres(addon.price)} × {booking.travellers.length}
                    </span>
                  ) : null}
                </span>
                <span className="shrink-0 font-semibold tabular-nums">
                  + {formatEgpFromPiastres(addon.price * booking.travellers.length)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="flex flex-col gap-3">
        <SectionHeading>{booking.paymentOption === "full" ? "Payment" : "Payment plan for this trip"}</SectionHeading>
        <ol className="overflow-hidden rounded-xl border border-line">
          {booking.installments.map((installment, index) => (
            <li
              key={installment.id}
              className={cn(
                "flex items-center gap-3 px-4 py-3 sm:gap-4 sm:px-5 sm:py-4",
                index > 0 && "border-t border-line",
                index === 0 ? "bg-yellow/10" : "bg-surface-2",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "inline-flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
                  index === 0 ? "bg-yellow text-on-yellow" : "bg-surface-1 text-text",
                )}
              >
                {installment.sequence}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold break-words">{installment.label}</span>
                <span className={cn("block text-sm", index === 0 ? "text-yellow" : "text-muted")}>
                  {index === 0 ? "When you book" : `Due ${formatCairoDate(installment.dueDate)}`}
                </span>
              </span>
              <span className="shrink-0 text-lg font-semibold tabular-nums">
                {formatEgpFromPiastres(installment.amount)}
              </span>
            </li>
          ))}
        </ol>
        {lateFee || cancellation ? (
          <p className="text-sm text-muted">{[lateFee, cancellation].filter(Boolean).join(" ")}</p>
        ) : null}
      </section>

      <dl className="flex flex-col gap-2 border-t border-line pt-5 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Total</dt>
          <dd className="tabular-nums">{formatEgpFromPiastres(review.data.total)}</dd>
        </div>
        {review.data.discount > 0 ? (
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Discount</dt>
            <dd className="text-success tabular-nums">−{formatEgpFromPiastres(review.data.discount)}</dd>
          </div>
        ) : null}
        <div className="flex justify-between gap-4 text-base font-semibold">
          <dt>Due now</dt>
          <dd className="tabular-nums">{formatEgpFromPiastres(review.data.dueNow)}</dd>
        </div>
        <p className="text-xs text-muted">{FEES_INCLUDED_LABEL}</p>
      </dl>

      {awaitingBooker ? (
        <FormAlert tone="info">
          <p>Sign the permission slip first.</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={onGoToSlip}>
            Go to the permission slip
          </Button>
        </FormAlert>
      ) : null}
      {awaitingGuardian ? (
        <FormAlert tone="info">
          <p>
            Pending permission. You can pay once {permission.guardian?.name ?? "the guardian"} signs the permission
            slip.
          </p>
          {permission.guardianShareUrl ? (
            <div className="mt-3">
              <ShareLinkButton path={permission.guardianShareUrl} />
            </div>
          ) : null}
        </FormAlert>
      ) : null}
      {closed ? <FormAlert>This booking can&apos;t be paid anymore.</FormAlert> : null}
      {amountChanged ? (
        <FormAlert>
          The amount due changed to {formatEgpFromPiastres(review.data.dueNow)}. Check it and press Pay again.
        </FormAlert>
      ) : null}
      {payError ? <FormAlert>{getErrorMessage(payError)}</FormAlert> : null}

      <div className="flex flex-col gap-1">
        <CheckCard
          label="I agree to the payment plan, the late-fee rule and the cancellation tiers for this trip."
          checked={agreed}
          onChange={(value) => {
            setAgreed(value);
            if (value) setAgreeError(undefined);
          }}
          error={agreeError}
        />
        {agreeError ? <p className="text-sm text-error">{agreeError}</p> : null}
      </div>

      <div className="flex flex-col items-stretch gap-2 sm:items-end">
        <Button
          size="lg"
          className="w-full sm:w-auto"
          disabled={blocked || paying || checking}
          onClick={async () => {
            if (!agreed) {
              setAgreeError("Tick to agree before you pay.");
              return;
            }
            // Pay only the amount the family sees: re-check the review right before handing off.
            const shown = review.data.dueNow;
            setChecking(true);
            const fresh = await review.refetch();
            setChecking(false);
            if (!fresh.data) return;
            if (fresh.data.dueNow !== shown) {
              setAmountChanged(true);
              return;
            }
            setAmountChanged(false);
            onPay({ settle, amount: fresh.data.dueNow });
          }}
        >
          {paying || checking ? "Opening Paymob…" : `Pay ${formatEgpFromPiastres(review.data.dueNow)}`}
        </Button>
        <p className="text-center text-xs text-muted sm:text-end">{FEES_INCLUDED_LABEL}</p>
      </div>
    </div>
  );
}
