import type { Metadata } from "next";
import { RequireAuth } from "@/features/family/auth/RequireAuth";
import { MyTrips } from "@/features/family/my/MyTrips";

// Owner: Dev B. WEB-70..76
export const metadata: Metadata = { title: "My trips" };

interface Props {
  searchParams: Promise<{ booking?: string | string[] }>;
}

export default async function MyTripsPage({ searchParams }: Props) {
  const { booking } = await searchParams;
  const bookingId = (Array.isArray(booking) ? booking[0] : booking)?.trim() || null;
  return (
    <RequireAuth>
      {/* Keyed by the booking in the URL, so a new ?booking= also resets the Upcoming/Past choice. */}
      <MyTrips key={bookingId ?? "none"} bookingId={bookingId} />
    </RequireAuth>
  );
}
