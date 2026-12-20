import type { Metadata } from "next";
import { RequireAuth } from "@/features/family/auth/RequireAuth";
import { RoomWithFriend } from "@/features/family/room/RoomWithFriend";

// Owner: Dev B. WEB-80..83
export const metadata: Metadata = { title: "Room with a friend" };

interface Props {
  searchParams: Promise<{ booking?: string | string[]; state?: string | string[] }>;
}

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)?.trim() || null;

export default async function RoomPage({ searchParams }: Props) {
  const { booking, state } = await searchParams;
  return (
    <RequireAuth>
      <RoomWithFriend bookingId={first(booking)} mockState={first(state)} />
    </RequireAuth>
  );
}
