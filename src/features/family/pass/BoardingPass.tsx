"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { Check, Download } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { api, getErrorMessage, isApiError, queryKeys } from "@/lib/api";
import {
  CAIRO_TIME_ZONE,
  FEES_INCLUDED_LABEL,
  formatCairoDateTime,
  formatEgpFromPiastres,
} from "@/lib/format";
import type { Booking, BookingCode } from "@/types";
import { useUnauthorizedRedirect } from "../auth/useUnauthorizedRedirect";
import { tripDatesLabel } from "../booking/tripDates";
import { FormAlert } from "../forms/FormAlert";
import { QrCode } from "./QrCode";
import { WalletButtons } from "./WalletButtons";
import { manageHref, WhatsNext } from "./WhatsNext";

const cairo = (value: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: CAIRO_TIME_ZONE,
    ...options,
  }).format(new Date(value));

function PassField({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <p className="text-[0.6875rem] font-semibold tracking-[0.2em] uppercase opacity-70">
        {label}
      </p>
      <p className="mt-1 font-semibold break-words">{children}</p>
    </div>
  );
}

/** The yellow boarding pass (design 12). Ink text on yellow only (UX-02). */
function Pass({
  booking,
  destination,
}: {
  booking: Booking;
  destination: string | null;
}) {
  return (
    <div className="grid overflow-hidden rounded-card bg-yellow text-on-yellow md:grid-cols-[minmax(0,1fr)_15rem]">
      <div className="flex min-w-0 flex-col gap-6 p-5 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <Image
            src="/images/07-TripIt-Logo-Ink.png"
            alt="TripIt"
            width={503}
            height={536}
            className="h-10 w-auto"
          />
          <p className="text-xs font-semibold tracking-[0.2em] uppercase">
            Boarding pass
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-[0.6875rem] font-semibold tracking-[0.2em] uppercase opacity-70">
            Trip
          </p>
          <p className="mt-1 font-display text-3xl font-bold break-words sm:text-4xl">
            {booking.tripName}
          </p>
          {destination ? (
            <p className="mt-1 text-sm opacity-80">{destination}</p>
          ) : null}
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="col-span-2 sm:col-span-1">
            <PassField
              label={booking.travellers.length > 1 ? "Travellers" : "Traveller"}
            >
              {booking.travellers.map((t) => t.fullName).join(", ")}
            </PassField>
          </div>
          <PassField label="Date">
            {cairo(booking.departureAt, {
              weekday: "short",
              day: "numeric",
              month: "short",
            })}
          </PassField>
          {booking.hasDepartureTime ? (
            <PassField label="Leaves">
              {cairo(booking.departureAt, {
                hour: "numeric",
                minute: "2-digit",
                hour12: true,
              })}
            </PassField>
          ) : null}
        </div>
      </div>
      <div className="flex flex-col items-center justify-center gap-3 border-t-2 border-dashed border-on-yellow/40 p-6 md:border-t-0 md:border-l-2">
        <QrCode
          value={booking.boardingCode}
          label={`Boarding QR code for ${booking.code}`}
          className="size-36"
        />
        <p className="text-[0.6875rem] font-semibold tracking-[0.2em] uppercase opacity-70">
          Booking
        </p>
        <p className="font-display text-2xl font-bold">{booking.code}</p>
        <p className="text-sm opacity-80">Show at the coach door</p>
      </div>
    </div>
  );
}

/** UX-42: the same receipt as a PDF, made by the API at that moment. */
function DownloadReceipt({ bookingId }: { bookingId: string }) {
  const receipt = useMutation({
    mutationFn: () => api.me.receipt(bookingId),
    // The API sends it as a download, so this page stays open.
    onSuccess: ({ url }) => window.location.assign(url),
  });
  return (
    <>
      {receipt.isError ? (
        <FormAlert>{getErrorMessage(receipt.error)}</FormAlert>
      ) : null}
      <Button
        variant="secondary"
        size="lg"
        className="w-full"
        iconLeft={<Download aria-hidden="true" className="size-4" />}
        onClick={() => receipt.mutate()}
        disabled={receipt.isPending}
      >
        {receipt.isPending ? "Preparing…" : "Download receipt"}
      </Button>
    </>
  );
}

/** Receipt with face amounts only (PAY-01): what was paid and what is still to pay. */
function Receipt({
  booking,
  dates,
}: {
  booking: Booking;
  dates: string | null;
}) {
  const paid = booking.installments.filter((i) => i.status === "paid");
  const unpaid = booking.installments.filter((i) => i.status !== "paid");
  const lastPaidAt = paid
    .map((i) => i.paidAt)
    .filter((v): v is string => v !== null)
    .sort()
    .at(-1);
  return (
    <div className="rounded-card border border-line bg-surface-1 p-5 font-mono text-sm sm:p-6">
      <div className="text-center font-sans">
        <p className="text-lg font-semibold">TripIt</p>
        <p className="text-muted">
          {[booking.tripName, dates].filter(Boolean).join(" · ")}
        </p>
        {lastPaidAt ? (
          <p className="mt-2 font-mono text-muted">
            {formatCairoDateTime(lastPaidAt)}
          </p>
        ) : null}
        <p className="font-mono text-muted">#{booking.code}</p>
      </div>
      <dl className="mt-4 flex flex-col gap-3 border-t border-dashed border-line pt-4">
        {paid.map((i) => (
          <div key={i.id} className="flex justify-between gap-4">
            <dt className="min-w-0 font-sans break-words">
              {i.label} · {i.sequence} of {booking.installments.length}
            </dt>
            <dd className="shrink-0">
              {formatEgpFromPiastres(i.amount + i.lateFee)}
            </dd>
          </div>
        ))}
        {booking.addons.map((addon) => (
          <div key={addon.id} className="flex justify-between gap-4 text-muted">
            <dt className="min-w-0 font-sans break-words">
              {addon.name} (add-on)
            </dt>
            <dd className="shrink-0">included</dd>
          </div>
        ))}
      </dl>
      <dl className="mt-4 flex flex-col gap-2 border-t border-dashed border-line pt-4">
        <div className="flex items-baseline justify-between gap-4">
          <dt className="font-sans">Total paid</dt>
          <dd className="text-xl">
            {formatEgpFromPiastres(booking.totals.paid)}
          </dd>
        </div>
        {unpaid.length > 0 ? (
          <div className="flex justify-between gap-4 font-sans">
            <dt className="text-muted">Still to pay</dt>
            <dd className="text-end">
              {formatEgpFromPiastres(booking.totals.outstanding)} in{" "}
              {unpaid.length} installment
              {unpaid.length === 1 ? "" : "s"}
            </dd>
          </div>
        ) : null}
      </dl>
      <p className="mt-2 font-sans text-xs text-muted">{FEES_INCLUDED_LABEL}</p>
    </div>
  );
}

/**
 * WEB-60, WEB-61: boarding-pass confirmation. Shown only for a confirmed booking from the API;
 * the payment return URL is never proof of payment (PAY-09).
 */
export function BoardingPass({ code }: { code: string }) {
  const booking = useQuery({
    queryKey: queryKeys.bookings.byCode(code),
    queryFn: () => api.bookings.byCode(code as BookingCode),
    // Paid state changes on the server (webhook): always ask again when the pass opens.
    staleTime: 0,
    refetchOnMount: "always",
  });
  const trip = useQuery({
    queryKey: queryKeys.trips.detail(booking.data?.tripSlug ?? "none"),
    queryFn: () => api.trips.get(booking.data?.tripSlug as string),
    enabled: Boolean(booking.data?.tripSlug),
  });
  useUnauthorizedRedirect(booking.error);

  let body: ReactNode;
  if (booking.isPending) {
    body = (
      <div className="flex flex-col gap-4" aria-busy="true">
        <span className="sr-only">Loading…</span>
        <Skeleton className="h-16 w-3/4" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  } else if (booking.isError) {
    body =
      isApiError(booking.error) && booking.error.status === 404 ? (
        <EmptyState
          wholePage
          title="We couldn't find this booking"
          description="Check the code, or open My trips to see all your bookings."
          action={<ButtonLink href="/my">Go to My trips</ButtonLink>}
        />
      ) : (
        <ErrorState
          wholePage
          error={booking.error}
          onRetry={() => void booking.refetch()}
        />
      );
  } else if (booking.data.status !== "confirmed") {
    const b = booking.data;
    body = (
      <EmptyState
        title={
          b.status === "held"
            ? "This booking isn't paid yet"
            : b.status === "expired"
              ? "This booking's hold ran out"
              : "This booking was cancelled"
        }
        description={
          b.status === "held"
            ? "Your boarding pass shows up here once the first payment is confirmed."
            : "Open My trips to see your bookings."
        }
        action={<ButtonLink href={manageHref(b)}>Go to My trips</ButtonLink>}
      />
    );
  } else {
    const b = booking.data;
    const firstName = b.travellers[0]?.fullName.split(/\s+/)[0] ?? "";
    const dates = tripDatesLabel(b.startDate, b.endDate);
    body = (
      <>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <Badge tone="success">
            <Check aria-hidden="true" className="size-3" />
            Paid {formatEgpFromPiastres(b.totals.paid)}
          </Badge>
          <span className="text-sm text-muted">Booking {b.code}</span>
        </div>
        <h1 className="mt-4 text-5xl break-words sm:text-7xl">
          You&apos;re going{firstName ? `, ${firstName}` : ""}.
        </h1>
        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-10">
          <div className="flex min-w-0 flex-col gap-6">
            <Pass
              booking={b}
              destination={trip.data?.destination.name ?? null}
            />
            {b.siblings.length > 0 ? (
              <nav
                aria-label="Other boarding passes"
                className="flex flex-col gap-3"
              >
                <p className="text-sm text-muted">
                  Everyone has their own pass. Open the others here.
                </p>
                <ul className="flex flex-wrap gap-2">
                  {b.siblings.map((sibling) => (
                    <li key={sibling.code}>
                      <ButtonLink
                        href={`/booking/${sibling.code}`}
                        variant="outline"
                        size="sm"
                      >
                        {sibling.fullName}
                      </ButtonLink>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}
            <WalletButtons bookingId={b.id} />
            <WhatsNext booking={b} />
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            <Receipt booking={b} dates={dates} />
            {b.canManage ? <DownloadReceipt bookingId={b.id} /> : null}
            <ButtonLink
              href="/my"
              variant="outline"
              size="lg"
              className="w-full"
            >
              Go to My trips
            </ButtonLink>
          </div>
        </div>
      </>
    );
  }

  return <section className="container-page py-8 sm:py-12">{body}</section>;
}
