"use client";

import { useQuery } from "@tanstack/react-query";
import { Plane, UserRound } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { api, queryKeys } from "@/lib/api";
import { cn } from "@/lib/cn";
import type { Booking } from "@/types";
import { useUnauthorizedRedirect } from "../auth/useUnauthorizedRedirect";
import { useNow } from "../booking/useNow";
import { isUpcoming } from "./dates";
import { ManageBooking } from "./ManageBooking";

type View = "upcoming" | "past";

function ViewSwitch({
  view,
  counts,
  onChange,
}: {
  view: View;
  counts: Record<View, number>;
  onChange: (v: View) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Show trips"
      className="inline-flex rounded-full border border-line bg-surface-1 p-1"
    >
      {(["upcoming", "past"] as const).map((value) => (
        <button
          key={value}
          type="button"
          aria-pressed={view === value}
          onClick={() => onChange(value)}
          className={cn(
            "rounded-full px-4 py-2 text-sm font-semibold transition-colors",
            view === value
              ? "bg-yellow text-on-yellow"
              : "text-muted hover:text-text",
          )}
        >
          {value === "upcoming" ? "Upcoming" : "Past"} · {counts[value]}
        </button>
      ))}
    </div>
  );
}

/** Picker shown when the family has more than one booking in the current view. */
function BookingPicker({
  bookings,
  selectedId,
}: {
  bookings: Booking[];
  selectedId: string;
}) {
  return (
    <nav
      aria-label="Your bookings"
      className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
    >
      {bookings.map((b) => (
        <Link
          key={b.id}
          href={`/my?booking=${encodeURIComponent(b.id)}`}
          scroll={false}
          aria-current={b.id === selectedId ? "page" : undefined}
          className={cn(
            "shrink-0 rounded-xl border px-4 py-2 text-sm",
            b.id === selectedId
              ? "border-yellow bg-yellow/10 text-text"
              : "border-line text-muted hover:text-text",
          )}
        >
          <span className="block font-semibold">{b.tripName}</span>
          <span className="block text-xs">
            {b.travellers.map((t) => t.fullName).join(", ")} ·{" "}
            <span className="font-mono">{b.code}</span>
          </span>
        </Link>
      ))}
    </nav>
  );
}

/** WEB-70..76: My trips. `?booking=<id>` picks which booking to manage. */
export function MyTrips({ bookingId }: { bookingId: string | null }) {
  const trips = useQuery({
    queryKey: queryKeys.me.trips,
    queryFn: api.me.trips,
  });
  useUnauthorizedRedirect(trips.error);
  const now = useNow(60_000);

  const groups = useMemo(() => {
    const all = trips.data ?? [];
    const at = now ?? 0;
    const upcoming = all
      .filter((b) => isUpcoming(b, at))
      .sort((a, b) => Date.parse(a.departureAt) - Date.parse(b.departureAt));
    const past = all
      .filter((b) => !isUpcoming(b, at))
      .sort((a, b) => Date.parse(b.departureAt) - Date.parse(a.departureAt));
    return { upcoming, past };
  }, [trips.data, now]);

  const requested =
    trips.data?.find((b) => b.id === bookingId || b.code === bookingId) ?? null;
  const defaultView: View =
    requested && now !== null && !isUpcoming(requested, now)
      ? "past"
      : "upcoming";
  const [chosenView, setChosenView] = useState<View | null>(null);
  const view = chosenView ?? defaultView;
  const list = groups[view];
  const selected =
    (requested && list.includes(requested) ? requested : list[0]) ?? null;

  let body: ReactNode;
  if (trips.isPending || now === null) {
    body = (
      <div className="flex flex-col gap-6" aria-busy="true">
        <span className="sr-only">Loading…</span>
        <Skeleton className="h-64 w-full" />
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
        </div>
      </div>
    );
  } else if (trips.isError) {
    body = (
      <ErrorState error={trips.error} onRetry={() => void trips.refetch()} />
    );
  } else if (trips.data.length === 0) {
    body = (
      <EmptyState
        icon={<Plane className="size-8" />}
        title="No trips yet"
        description="When you book a trip, it shows up here with its countdown, payments and to-dos."
        action={<ButtonLink href="/trips">Find a trip</ButtonLink>}
      />
    );
  } else if (!selected) {
    body = (
      <EmptyState
        title={view === "upcoming" ? "No upcoming trips" : "No past trips"}
        action={
          view === "upcoming" ? (
            <ButtonLink href="/trips">Find a trip</ButtonLink>
          ) : undefined
        }
      />
    );
  } else {
    body = (
      <div className="flex flex-col gap-6">
        {list.length > 1 ? (
          <BookingPicker bookings={list} selectedId={selected.id} />
        ) : null}
        <ManageBooking key={selected.id} booking={selected} />
      </div>
    );
  }

  return (
    <section className="container-page py-8 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-5xl sm:text-7xl">My trips</h1>
          <Link
            href="/account"
            className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm text-muted underline-offset-4 hover:text-text hover:underline"
          >
            <UserRound aria-hidden="true" className="size-4" />
            Your profile
          </Link>
        </div>
        {trips.data && trips.data.length > 0 && now !== null ? (
          <ViewSwitch
            view={view}
            counts={{
              upcoming: groups.upcoming.length,
              past: groups.past.length,
            }}
            onChange={setChosenView}
          />
        ) : null}
      </div>
      <div className="mt-8">{body}</div>
    </section>
  );
}
