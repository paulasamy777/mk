"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { api, isApiError, queryKeys } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { useBookingDraftStore, type BookingStep } from "@/stores/bookingDraftStore";
import type { Trip } from "@/types";
import type { FieldErrors } from "../forms/fieldErrors";
import { BookingSummary } from "./BookingSummary";
import { estimateSummary, reviewSummary } from "./pricing";
import { StepCard, type StepCardState } from "./StepCard";
import { PaymobHandoff } from "../payment/PaymobHandoff";
import { usePayment } from "../payment/usePayment";
import { HoldNotice, useHoldExpired } from "./HoldNotice";
import { StepHealth } from "./StepHealth";
import { StepPermissionSlip } from "./StepPermissionSlip";
import { StepReviewPay } from "./StepReviewPay";
import { StepWhoIsGoing } from "./StepWhoIsGoing";
import { mapCreateError } from "./createErrors";
import { healthRecap, slipRecap, travellersRecap } from "./recaps";
import { toCreateInput, useCreateBooking } from "./useCreateBooking";

const STEP_TITLES: Record<BookingStep, string> = {
  1: "Who is going",
  2: "Health and emergency contact",
  3: "Permission slip",
  4: "Review and pay",
};

function stateOf(step: BookingStep, current: BookingStep): StepCardState {
  if (step === current) return "open";
  return step < current ? "done" : "upcoming";
}

function FlowSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true">
      <span className="sr-only">Loading…</span>
      <Skeleton className="h-5 w-48" />
      <Skeleton className="h-14 w-64" />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex flex-col gap-3">
          <Skeleton className="h-96 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
        <Skeleton className="hidden h-80 lg:block" />
      </div>
    </div>
  );
}

/** Booking is not possible: closed or sold out (WEB-36). No waitlist. */
function Unavailable({ trip, reason }: { trip: Pick<Trip, "slug" | "name">; reason: "closed" | "sold_out" }) {
  return (
    <Card className="flex flex-col items-start gap-4 sm:p-8">
      <h2 className="text-2xl">
        {reason === "sold_out" ? "This trip is sold out." : "Booking for this trip is closed."}
      </h2>
      <div className="flex flex-wrap gap-3">
        <ButtonLink href={`/trips/${trip.slug}`} variant="outline">
          Back to {trip.name}
        </ButtonLink>
        <ButtonLink href="/trips" variant="secondary">
          See other trips
        </ButtonLink>
      </div>
    </Card>
  );
}

interface BookingFlowProps {
  slug: string;
  /** School code from the trip page link (/book/<slug>?code=<schoolCode>). */
  schoolCode: string | null;
}

/** WEB-50..57: the 4-step booking flow. The draft survives refresh and the sign-in round trip (WEB-44). */
export function BookingFlow({ slug, schoolCode }: BookingFlowProps) {
  const tripQuery = useQuery({ queryKey: queryKeys.trips.detail(slug), queryFn: () => api.trips.get(slug) });
  const account = useAuthStore((s) => s.account);
  const draft = useBookingDraftStore();
  const [serverErrors, setServerErrors] = useState<FieldErrors>({});
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const [stepTwoErrors, setStepTwoErrors] = useState<FieldErrors>({});
  const [stepTwoMessage, setStepTwoMessage] = useState<string | null>(null);
  const [unavailable, setUnavailable] = useState<"sold_out" | "closed" | null>(null);
  // Bumped after a server error so the step forms remount with the new errors.
  const [formKey, setFormKey] = useState(0);
  const createBooking = useCreateBooking();
  const bookingId = draft.booking?.id ?? null;
  const bookingQuery = useQuery({
    queryKey: queryKeys.me.trip(bookingId ?? "none"),
    queryFn: () => api.me.trip(bookingId as string),
    enabled: bookingId !== null,
    // While the guardian has not signed, look again now and then so Pay unlocks by itself (WEB-54).
    refetchInterval: (query) => (query.state.data?.permission.status === "awaiting_guardian" ? 15_000 : false),
  });
  const reviewQuery = useQuery({
    queryKey: queryKeys.bookings.review(bookingId ?? "none"),
    queryFn: () => api.bookings.review(bookingId as string),
    enabled: bookingId !== null && draft.step >= 3,
  });
  const payment = usePayment();
  const holdExpired = useHoldExpired(draft.booking?.holdExpiresAt ?? null);

  const accountId = account?.id ?? null;
  useEffect(() => {
    const store = useBookingDraftStore.getState();
    if (accountId && store.ownerId && store.ownerId !== accountId) store.reset();
    store.start(slug, schoolCode);
    if (accountId) store.setOwner(accountId);
  }, [slug, schoolCode, accountId]);

  // PAY-07: the hand-off screen replaces the flow while the browser goes to Paymob.
  if (payment.handoff) {
    return <PaymobHandoff handoff={payment.handoff} onLeave={() => useBookingDraftStore.getState().reset()} />;
  }

  const trip = tripQuery.data;
  const backHref = `/trips/${slug}`;

  let body: ReactNode;
  if (tripQuery.isPending || draft.tripSlug !== slug) {
    body = <FlowSkeleton />;
  } else if (tripQuery.isError || !trip) {
    const notFound = isApiError(tripQuery.error) && tripQuery.error.status === 404;
    body = notFound ? (
      <ErrorState
        title="We couldn't find this trip"
        message="The link may be old. Find it again in the trips list."
        className="mt-6"
      />
    ) : (
      <ErrorState error={tripQuery.error} onRetry={() => void tripQuery.refetch()} className="mt-6" />
    );
  } else {
    const schoolTrip = trip.visibility === "school";
    const school = schoolTrip ? trip.school : null;
    const tripReason = trip.bookingState === "sold_out" ? "sold_out" : trip.bookingState === "closed" ? "closed" : null;
    const blockedReason = draft.booking ? null : (unavailable ?? tripReason);
    const summary =
      reviewQuery.data && bookingQuery.data
        ? reviewSummary(reviewQuery.data, bookingQuery.data)
        : estimateSummary(trip, draft.travellers.length, draft.addonIds, draft.paymentOption, draft.planId);
    // A stale draft can't open a later step than its data allows.
    const step: BookingStep = draft.travellers.length === 0 ? 1 : !draft.booking && draft.step > 2 ? 2 : draft.step;

    body = (
      <>
        <Link href={backHref} className="inline-flex items-center gap-2 text-sm text-muted hover:text-text">
          <ArrowLeft aria-hidden="true" className="size-4" />
          <span className="break-words">{trip.name}</span>
        </Link>
        <h1 className="mt-4 text-5xl sm:text-6xl">Book a seat</h1>
        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
          <div className="flex min-w-0 flex-col gap-3">
            {blockedReason ? (
              <Unavailable trip={trip} reason={blockedReason} />
            ) : (
              <>
                <StepCard
                  number={1}
                  title={STEP_TITLES[1]}
                  state={stateOf(1, step)}
                  summary={travellersRecap(draft.travellers)}
                  onEdit={draft.booking ? undefined : () => draft.goToStep(1)}
                >
                  <StepWhoIsGoing
                    key={`who-${formKey}`}
                    initial={draft.travellers}
                    school={school}
                    schoolTrip={schoolTrip}
                    accountEmail={account?.email ?? ""}
                    serverErrors={serverErrors}
                    serverMessage={serverMessage}
                    onContinue={(travellers) => {
                      setServerErrors({});
                      setServerMessage(null);
                      draft.setTravellers(travellers);
                      draft.goToStep(2);
                    }}
                  />
                </StepCard>
                <StepCard
                  number={2}
                  title={STEP_TITLES[2]}
                  state={stateOf(2, step)}
                  summary={healthRecap(draft.health, draft.emergencyContact)}
                  onEdit={draft.booking ? undefined : () => draft.goToStep(2)}
                >
                  <StepHealth
                    key={`health-${formKey}`}
                    trip={trip}
                    account={account}
                    initial={{
                      health: draft.health,
                      emergencyContact: draft.emergencyContact,
                      addonIds: draft.addonIds,
                      paymentOption: draft.paymentOption,
                      planId: draft.planId,
                    }}
                    pending={createBooking.isPending}
                    serverErrors={stepTwoErrors}
                    serverMessage={stepTwoMessage}
                    onChoice={({ addonIds, paymentOption, planId }) => {
                      draft.setAddons(addonIds);
                      draft.setPayment(paymentOption, planId);
                    }}
                    onSubmit={(values) => {
                      const store = useBookingDraftStore.getState();
                      store.setHealth(values.health);
                      store.setEmergencyContact(values.emergencyContact);
                      store.setPayment(values.paymentOption, values.planId);
                      store.setAddons(values.addonIds);
                      setStepTwoMessage(null);
                      createBooking.mutate(toCreateInput(slug, draft.schoolCode, draft.travellers, values), {
                        onSuccess: (booking) => {
                          store.setBooking({
                            id: booking.id,
                            code: booking.code,
                            holdExpiresAt: booking.holdExpiresAt,
                          });
                          store.goToStep(3);
                        },
                        onError: (error) => {
                          const mapped = mapCreateError(error, draft.travellers);
                          if (mapped.unavailable) {
                            setUnavailable(mapped.unavailable);
                            void tripQuery.refetch();
                            return;
                          }
                          setServerErrors(mapped.travellerErrors);
                          setServerMessage(mapped.step === 1 ? mapped.message : null);
                          setStepTwoErrors(mapped.stepTwoErrors);
                          setStepTwoMessage(mapped.step === 2 ? mapped.message : null);
                          setFormKey((k) => k + 1);
                          store.goToStep(mapped.step);
                        },
                      });
                    }}
                  />
                </StepCard>
                {draft.booking ? (
                  <HoldNotice
                    holdExpiresAt={draft.booking.holdExpiresAt}
                    onStartAgain={() => {
                      const store = useBookingDraftStore.getState();
                      store.reset();
                      store.start(slug, schoolCode);
                    }}
                  />
                ) : null}
                <StepCard
                  number={3}
                  title={STEP_TITLES[3]}
                  state={stateOf(3, step)}
                  summary={bookingQuery.data ? slipRecap(bookingQuery.data) : undefined}
                  onEdit={() => draft.goToStep(3)}
                >
                  {bookingQuery.data ? (
                    <StepPermissionSlip
                      trip={trip}
                      booking={bookingQuery.data}
                      account={account}
                      onContinue={() => draft.goToStep(4)}
                    />
                  ) : bookingQuery.isError ? (
                    <ErrorState error={bookingQuery.error} onRetry={() => void bookingQuery.refetch()} />
                  ) : (
                    <Skeleton className="h-64 w-full" />
                  )}
                </StepCard>
                <StepCard number={4} title={STEP_TITLES[4]} state={stateOf(4, step)}>
                  {bookingQuery.data ? (
                    <StepReviewPay
                      trip={trip}
                      booking={bookingQuery.data}
                      holdExpired={holdExpired}
                      paying={payment.isPending}
                      payError={payment.error}
                      onGoToSlip={() => draft.goToStep(3)}
                      onPay={({ settle, amount }) =>
                        payment.pay({
                          bookingId: bookingQuery.data.id,
                          bookingCode: bookingQuery.data.code,
                          tripName: trip.name,
                          tripSlug: trip.slug,
                          settle,
                          amount,
                        })
                      }
                    />
                  ) : (
                    <Skeleton className="h-64 w-full" />
                  )}
                </StepCard>
              </>
            )}
          </div>
          <BookingSummary trip={trip} data={summary} />
        </div>
      </>
    );
  }

  return <section className="container-page pt-8 pb-32 sm:pt-12 lg:pb-20">{body}</section>;
}
