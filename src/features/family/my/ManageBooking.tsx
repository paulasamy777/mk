"use client";

import { useQuery } from "@tanstack/react-query";
import { api, queryKeys } from "@/lib/api";
import type { Booking } from "@/types";
import { PaymentsCard } from "./PaymentsCard";
import { TripHero } from "./TripHero";

/** WEB-71..75: one booking: countdown, payments, to-dos, permission slip, cancellation. */
export function ManageBooking({ booking }: { booking: Booking }) {
  const trip = useQuery({
    queryKey: queryKeys.trips.detail(booking.tripSlug),
    queryFn: () => api.trips.get(booking.tripSlug),
  });
  return (
    <div className="flex flex-col gap-6">
      <TripHero booking={booking} trip={trip.data} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <PaymentsCard booking={booking} />
      </div>
    </div>
  );
}
