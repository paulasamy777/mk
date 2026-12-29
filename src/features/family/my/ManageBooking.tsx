"use client";

import { useQuery } from "@tanstack/react-query";
import { api, queryKeys } from "@/lib/api";
import { Card } from "@/components/ui/Card";
import { useAuthStore } from "@/stores/authStore";
import type { Booking } from "@/types";
import { StepPermissionSlip } from "../booking/StepPermissionSlip";
import { CancellationRequest } from "./CancellationRequest";
import { PaymentsCard } from "./PaymentsCard";
import { SlipCard } from "./SlipCard";
import { ToDoCard } from "./ToDoCard";
import { TripAlbum } from "./TripAlbum";
import { TripUpdates } from "./TripUpdates";
import { TripHero } from "./TripHero";

/** WEB-71..75: one booking: countdown, payments, to-dos, permission slip, cancellation. */
export function ManageBooking({ booking }: { booking: Booking }) {
  const trip = useQuery({
    queryKey: queryKeys.trips.detail(booking.tripSlug),
    queryFn: () => api.trips.get(booking.tripSlug),
  });
  // The photo links stop working after five minutes, so they are asked for again before that.
  const moments = useQuery({
    queryKey: queryKeys.me.moments(booking.id),
    queryFn: () => api.me.moments(booking.id),
    enabled: booking.status === "confirmed",
    staleTime: 60_000,
    refetchInterval: 4 * 60_000,
  });
  const account = useAuthStore((s) => s.account);
  return (
    <div className="flex flex-col gap-6">
      <TripHero booking={booking} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start">
        <PaymentsCard booking={booking} />
        <div className="flex min-w-0 flex-col gap-6">
          <ToDoCard booking={booking} />
          {trip.data &&
          booking.canManage &&
          booking.status === "held" &&
          booking.permission.status === "awaiting_booker" ? (
            <Card className="flex flex-col gap-4">
              <h2 className="text-2xl">Permission slip</h2>
              {/* The family left the booking flow before signing (WEB-72). */}
              <StepPermissionSlip
                trip={trip.data}
                booking={booking}
                account={account}
                onContinue={() => {}}
              />
            </Card>
          ) : (
            <SlipCard booking={booking} />
          )}
          <TripUpdates
            updates={
              moments.data?.updates.length
                ? moments.data.updates
                : (trip.data?.updates ?? [])
            }
          />
          {moments.data ? (
            <TripAlbum booking={booking} moments={moments.data} />
          ) : null}
        </div>
      </div>
      <div className="flex flex-col gap-3 rounded-card border border-line bg-surface-1 px-4 py-4 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="min-w-0 break-words text-muted">
          Booking <span className="font-mono text-text">{booking.code}</span> ·{" "}
          {booking.travellers
            .map((t) =>
              [t.fullName, t.grade, t.school?.name].filter(Boolean).join(", "),
            )
            .join(" · ")}
        </p>
        {booking.canManage &&
        (booking.status === "held" || booking.status === "confirmed") ? (
          <CancellationRequest booking={booking} />
        ) : null}
      </div>
    </div>
  );
}
