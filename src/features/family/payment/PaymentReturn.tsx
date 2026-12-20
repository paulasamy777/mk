"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, CheckCircle2, RefreshCw, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, type ReactNode } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { api, getErrorMessage, queryKeys } from "@/lib/api";
import { cn } from "@/lib/cn";
import { formatCairoDateTime, formatEgpFromPiastres } from "@/lib/format";
import { FormAlert } from "../forms/FormAlert";
import { forgetAttemptKeys } from "./idempotency";
import { readPaymentContext, type PaymentContext } from "./paymentContext";
import { PaymobHandoff } from "./PaymobHandoff";
import { usePayment } from "./usePayment";

const POLL_MS = 5_000;

function Row({ label, value, tone }: { label: string; value: ReactNode; tone?: "success" | "error" | "yellow" }) {
  return (
    <div className="flex flex-wrap justify-between gap-x-4 gap-y-0.5 py-1">
      <dt className="text-muted">{label}</dt>
      <dd
        className={cn(
          "tabular-nums",
          tone === "success" && "text-success",
          tone === "error" && "text-error",
          tone === "yellow" && "text-yellow",
        )}
      >
        {value}
      </dd>
    </div>
  );
}

function Details({ context, status }: { context: PaymentContext | null; status: "failed" | "pending" }) {
  const booking = useQuery({
    queryKey: queryKeys.me.trip(context?.bookingId ?? "none"),
    queryFn: () => api.me.trip(context?.bookingId as string),
    enabled: context !== null,
  });
  if (!context) return null;
  const hold = booking.data?.status === "held" ? booking.data.holdExpiresAt : null;
  return (
    <dl className="rounded-xl bg-surface-2 p-4 text-sm">
      <Row label="Booking" value={context.bookingCode} />
      <Row label="Details" value="Saved" tone="success" />
      {booking.data?.permission.status === "signed" ? (
        <Row label="Permission slip" value="Signed" tone="success" />
      ) : null}
      <Row
        label={formatEgpFromPiastres(context.amount)}
        value={status === "failed" ? "Not paid" : "Pending at Paymob"}
        tone={status === "failed" ? "error" : "yellow"}
      />
      {hold ? <Row label="Your seat" value={`Held until ${formatCairoDateTime(hold)}`} /> : null}
    </dl>
  );
}

function StatusCard({
  icon,
  tone,
  title,
  children,
}: {
  icon: ReactNode;
  tone: "error" | "yellow";
  title: string;
  children: ReactNode;
}) {
  return (
    <Card className="flex flex-col gap-5 sm:p-8">
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex size-14 items-center justify-center rounded-full",
          tone === "error" ? "bg-error/15 text-error" : "bg-yellow/15 text-yellow",
        )}
      >
        {icon}
      </span>
      <h2 className="text-3xl sm:text-4xl">{title}</h2>
      {children}
    </Card>
  );
}

/**
 * PAY-08, PAY-09: the page Paymob sends the browser back to. The address bar is never proof of payment:
 * the state comes from GET /payments/:id/status. Pending polls and never offers Pay again.
 */
export function PaymentReturn({ paymentId }: { paymentId: string | null }) {
  const router = useRouter();
  // Rendered only in the browser (inside RequireAuth), so sessionStorage can be read while rendering.
  // Follows `paymentId`, so a retry can never use another payment's booking.
  const context = useMemo<PaymentContext | null>(() => (paymentId ? readPaymentContext(paymentId) : null), [paymentId]);
  const payment = usePayment();

  const status = useQuery({
    queryKey: queryKeys.payments.status(paymentId ?? "none"),
    queryFn: () => api.payments.status(paymentId as string),
    enabled: paymentId !== null,
    refetchInterval: (query) => (query.state.data?.status === "pending" ? POLL_MS : false),
    refetchIntervalInBackground: false,
  });

  // Only a final answer ends the attempt. While pending, the key is kept so a retry can't create a second payment.
  const finished = status.data?.status === "paid" || status.data?.status === "failed";
  useEffect(() => {
    if (finished) forgetAttemptKeys();
  }, [finished]);

  const paidCode = status.data?.status === "paid" ? status.data.bookingCode : null;
  useEffect(() => {
    if (paidCode) router.replace(`/booking/${paidCode}`);
  }, [paidCode, router]);

  if (payment.handoff) return <PaymobHandoff handoff={payment.handoff} />;

  let title = "Payment";
  let body: ReactNode;
  if (!paymentId) {
    body = (
      <EmptyState
        title="We couldn't find this payment"
        description="Open My trips to see your bookings and payments."
        action={<ButtonLink href="/my">Go to My trips</ButtonLink>}
      />
    );
  } else if (status.isPending) {
    body = (
      <Card className="flex flex-col gap-4 sm:p-8" aria-busy="true">
        <p className="text-muted">Checking your payment…</p>
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-24 w-full" />
      </Card>
    );
  } else if (status.isError) {
    body = <ErrorState error={status.error} onRetry={() => void status.refetch()} />;
  } else if (status.data.status === "paid") {
    body = (
      <Card className="flex flex-col items-start gap-4 sm:p-8" aria-live="polite">
        <CheckCircle2 aria-hidden="true" className="size-10 text-success" />
        <h2 className="text-3xl">Payment confirmed</h2>
        <ButtonLink
          href={status.data.bookingCode ? `/booking/${status.data.bookingCode}` : "/my"}
          iconRight={<ArrowRight aria-hidden="true" className="size-5" />}
        >
          {status.data.bookingCode ? "Open your boarding pass" : "Go to My trips"}
        </ButtonLink>
      </Card>
    );
  } else if (status.data.status === "failed") {
    body = (
      <StatusCard icon={<X className="size-6" />} tone="error" title="The payment didn't go through">
        <p className="text-muted">
          <span className="font-semibold text-text">Nothing was charged.</span>
        </p>
        <Details context={context} status="failed" />
        {payment.error ? <FormAlert>{getErrorMessage(payment.error)}</FormAlert> : null}
        <div className="flex flex-col gap-3 sm:flex-row">
          {context ? (
            <Button
              size="lg"
              disabled={payment.isPending}
              iconRight={<ArrowRight aria-hidden="true" className="size-5" />}
              onClick={() => payment.pay(context)}
            >
              {payment.isPending ? "Opening Paymob…" : "Try again on Paymob"}
            </Button>
          ) : null}
          <ButtonLink href="/my" variant={context ? "outline" : "primary"} size="lg">
            Go to My trips
          </ButtonLink>
        </div>
      </StatusCard>
    );
  } else {
    title = "Almost there";
    body = (
      <StatusCard icon={<RefreshCw className="size-6" />} tone="yellow" title="We're confirming your payment">
        <p className="text-muted">
          This usually takes under 2 minutes. <span className="font-semibold text-text">Don&apos;t pay again</span>:
          we&apos;ll message you on WhatsApp when it&apos;s confirmed.
        </p>
        <Details context={context} status="pending" />
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            variant="outline"
            size="lg"
            disabled={status.isFetching}
            iconLeft={<RefreshCw aria-hidden="true" className={cn("size-5", status.isFetching && "animate-spin")} />}
            onClick={() => void status.refetch()}
          >
            Check again
          </Button>
          <ButtonLink href="/my" variant="outline" size="lg">
            Go to My trips
          </ButtonLink>
        </div>
      </StatusCard>
    );
  }

  return (
    <section className="container-page py-8 sm:py-12">
      <div className="max-w-3xl">
        {context?.tripSlug ? (
          <Link
            href={`/trips/${context.tripSlug}`}
            className="inline-flex items-center gap-2 text-sm text-muted hover:text-text"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            <span className="break-words">{context.tripName}</span>
          </Link>
        ) : null}
        <h1 className="mt-4 text-5xl sm:text-6xl">{title}</h1>
        <div className="mt-8">{body}</div>
      </div>
    </section>
  );
}
