"use client";

import { useQuery } from "@tanstack/react-query";
import { api, queryKeys } from "@/lib/api";
import type { Booking } from "@/types";

/**
 * The booking a /my sub-page is about: `?booking=<id>` when given, otherwise the first booking
 * that `pick` accepts. Shared by Room with a friend and ID upload.
 */
export function useBookingParam(bookingId: string | null, pick: (booking: Booking) => boolean) {
  const list = useQuery({ queryKey: queryKeys.me.trips, queryFn: api.me.trips, enabled: bookingId === null });
  const one = useQuery({
    queryKey: queryKeys.me.trip(bookingId ?? "none"),
    queryFn: () => api.me.trip(bookingId as string),
    enabled: bookingId !== null,
  });
  if (bookingId !== null) return { booking: one.data ?? null, query: one, empty: false };
  const booking = list.data?.find(pick) ?? null;
  return { booking, query: list, empty: list.isSuccess && booking === null };
}
