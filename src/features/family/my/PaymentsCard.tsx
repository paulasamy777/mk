"use client";

import { AlertTriangle, Check, Clock } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getErrorMessage } from "@/lib/api";
import { cn } from "@/lib/cn";
import {
  FEES_INCLUDED_LABEL,
  formatCairoDate,
  formatEgpFromPiastres,
} from "@/lib/format";
import type { Booking, Installment, PaySettle } from "@/types";
import { FormAlert } from "../forms/FormAlert";
import { useNow } from "../booking/useNow";
import { PaymobHandoff } from "../payment/PaymobHandoff";
import { usePayment } from "../payment/usePayment";
import { daysUntil, relativeDays } from "./dates";

const due = (i: Installment) => i.amount + i.lateFee;

function InstallmentRow({
  installment,
  now,
  action,
}: {
  installment: Installment;
  now: number | null;
  action?: ReactNode;
}) {
  const paid = installment.status === "paid";
  const overdue = installment.status === "overdue";
  const Icon = paid ? Check : overdue ? AlertTriangle : Clock;
  const days = now === null ? null : daysUntil(installment.dueDate, now);
  let detail: string;
  if (paid)
    detail = installment.paidAt
      ? `Paid ${formatCairoDate(installment.paidAt)}`
      : "Paid";
  else if (overdue)
    detail = `Overdue since ${formatCairoDate(installment.dueDate)}`;
  else
    detail = `Due ${formatCairoDate(installment.dueDate)}${days !== null && days >= 0 ? ` · ${relativeDays(days)}` : ""}`;
  return (
    <li className="flex items-center gap-3 py-4 sm:gap-4">
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex size-9 shrink-0 items-center justify-center rounded-full",
          paid
            ? "bg-success/15 text-success"
            : overdue
              ? "bg-error/15 text-error"
              : "bg-surface-2 text-muted",
        )}
      >
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold break-words">
          {installment.label} · {formatEgpFromPiastres(installment.amount)}
        </span>
        <span
          className={cn("block text-sm", overdue ? "text-error" : "text-muted")}
        >
          {detail}
        </span>
        {installment.lateFee > 0 && !paid ? (
          <span className="block text-sm text-error">
            Late fee {formatEgpFromPiastres(installment.lateFee)}
          </span>
        ) : null}
      </span>
      {action}
    </li>
  );
}

/**
 * WEB-71, PAY-03, PAY-04: installments with due date, status and late fee. Installments are paid in order,
 * so only the next one has "Pay now"; "Pay the rest" settles the whole balance. Both go through Paymob.
 */
export function PaymentsCard({ booking }: { booking: Booking }) {
  const now = useNow(60_000);
  const payment = usePayment();
  const unpaid = booking.installments
    .filter((i) => i.status !== "paid")
    .sort((a, b) => a.sequence - b.sequence);
  const next = unpaid[0];
  const rest = booking.totals.payoff;
  const saved = booking.totals.outstanding - rest;
  const total = booking.totals.total;
  const paidPct =
    total > 0 ? Math.min(100, (booking.totals.paid / total) * 100) : 0;
  const nextPct =
    total > 0 && next
      ? Math.min(100 - paidPct, (next.amount / total) * 100)
      : 0;
  const waitingForGuardian = booking.permission.status === "awaiting_guardian";
  const waitingForSlip = booking.permission.status === "awaiting_booker";
  const canPay =
    booking.canManage &&
    (booking.status === "held" || booking.status === "confirmed") &&
    !waitingForGuardian &&
    !waitingForSlip;

  // PAY-07: the hand-off covers the page while the browser goes to Paymob.
  if (payment.handoff) {
    return (
      <div className="fixed inset-0 z-50 flex overflow-y-auto bg-ink">
        <PaymobHandoff handoff={payment.handoff} />
      </div>
    );
  }

  const pay = (settle: PaySettle, amount: number) =>
    payment.pay({
      bookingId: booking.id,
      bookingCode: booking.code,
      tripName: booking.tripName,
      tripSlug: booking.tripSlug,
      settle,
      amount,
    });

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-2xl">Payments</h2>
        <p className="text-sm text-muted">
          {formatEgpFromPiastres(booking.totals.paid)} of{" "}
          {formatEgpFromPiastres(total)} paid
        </p>
      </div>
      <svg
        viewBox="0 0 100 2"
        preserveAspectRatio="none"
        className="h-2 w-full rounded-full"
        aria-hidden="true"
      >
        <rect width="100" height="2" className="fill-surface-2" />
        <rect width={paidPct} height="2" className="fill-success" />
        <rect x={paidPct} width={nextPct} height="2" className="fill-yellow" />
      </svg>
      {booking.totals.discount > 0 ? (
        <p className="text-sm text-muted">
          Discount {formatEgpFromPiastres(booking.totals.discount)} included
        </p>
      ) : null}

      <ol className="divide-y divide-line">
        {[...booking.installments]
          .sort((a, b) => a.sequence - b.sequence)
          .map((installment) => (
            <InstallmentRow
              key={installment.id}
              installment={installment}
              now={now}
              action={
                installment.id === next?.id && canPay ? (
                  <Button
                    size="sm"
                    className="shrink-0"
                    disabled={payment.isPending}
                    onClick={() => pay("next", due(installment))}
                  >
                    Pay now
                    <span className="sr-only">: {installment.label}</span>
                  </Button>
                ) : undefined
              }
            />
          ))}
      </ol>

      {waitingForGuardian ? (
        <FormAlert tone="info">
          Pending permission: you can pay once the guardian signs the permission
          slip.
        </FormAlert>
      ) : null}
      {waitingForSlip && booking.status === "held" ? (
        <FormAlert tone="info">
          You can pay once the permission slip is signed.
        </FormAlert>
      ) : null}
      {payment.error ? (
        <FormAlert>{getErrorMessage(payment.error)}</FormAlert>
      ) : null}

      {canPay && unpaid.length > 1 ? (
        <div className="flex flex-col gap-2 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted">
            {saved > 0
              ? `Pay everything that is left now and save ${formatEgpFromPiastres(saved)}.`
              : "Pay everything that is left in one go."}
          </p>
          <Button
            variant="outline"
            disabled={payment.isPending}
            onClick={() => pay("balance", rest)}
          >
            Pay the rest · {formatEgpFromPiastres(rest)}
          </Button>
        </div>
      ) : null}
      {unpaid.length > 0 ? (
        <p className="text-xs text-muted">{FEES_INCLUDED_LABEL}</p>
      ) : null}
    </Card>
  );
}
