"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Check, Clock, Heart, Lock, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { api, getErrorMessage, queryKeys } from "@/lib/api";
import { USE_MOCK } from "@/lib/env";
import { formatCairoDate, formatCairoDateTime } from "@/lib/format";
import type { Booking, RoomFriend, RoomMatch, RoomMatchState } from "@/types";
import { useUnauthorizedRedirect } from "../auth/useUnauthorizedRedirect";
import { tripDatesLabel } from "../booking/tripDates";
import { FormAlert } from "../forms/FormAlert";
import { manageHref } from "../pass/WhatsNext";
import { useBookingParam } from "./useBookingParam";

const STATES: RoomMatchState[] = ["not_open", "open", "pending", "matched", "declined", "closed"];

function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();
}

const firstName = (name: string) => name.split(/\s+/)[0] ?? name;

function Avatar({ name }: { name: string }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-2 text-sm font-semibold"
    >
      {initials(name)}
    </span>
  );
}

function stateBadge(room: RoomMatch): { label: string; tone: BadgeTone } {
  switch (room.state) {
    case "not_open":
      return { label: "Not open yet", tone: "muted" };
    case "open":
    case "declined":
      return {
        label: room.closesAt ? `Open · closes ${formatCairoDate(room.closesAt)}` : "Open",
        tone: "yellow",
      };
    case "pending":
      return { label: "Pending", tone: "neutral" };
    case "matched":
      return { label: "Matched", tone: "success" };
    case "closed":
      return { label: "Closed", tone: "muted" };
  }
}

function FriendCard({ friend, note }: { friend: RoomFriend; note: ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-surface-2 p-4">
      <Avatar name={friend.fullName} />
      <div className="min-w-0">
        <p className="font-semibold break-words">{friend.fullName}</p>
        <p className="text-sm text-muted">{note}</p>
      </div>
    </div>
  );
}

/** WEB-81: only travellers booked on the same trip are offered (the API sends them as `candidates`). */
function PickList({
  room,
  pending,
  onPick,
}: {
  room: RoomMatch;
  pending: boolean;
  onPick: (friend: RoomFriend) => void;
}) {
  const [query, setQuery] = useState("");
  const shown = room.candidates.filter((c) => c.fullName.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-2xl">{room.peerLimit > 1 ? `Pick up to ${room.peerLimit} friends` : "Pick one friend"}</h2>
      {room.candidates.length > 5 ? (
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted"
          />
          <Input
            label="Search by name"
            hideLabel
            placeholder="Search by name"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="ps-11"
          />
        </div>
      ) : null}
      {room.candidates.length === 0 ? (
        <p className="text-muted">Nobody else on this trip can be picked right now.</p>
      ) : shown.length === 0 ? (
        <p className="text-muted">No one with that name on this trip.</p>
      ) : (
        <ul className="divide-y divide-line">
          {shown.map((friend) => (
            <li key={friend.travellerId} className="flex items-center gap-3 py-3">
              <Avatar name={friend.fullName} />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold break-words">{friend.fullName}</span>
                {friend.school ? <span className="block text-sm text-muted">{friend.school}</span> : null}
              </span>
              <Button variant="outline" size="sm" disabled={pending} onClick={() => onPick(friend)}>
                Pick<span className="sr-only"> {friend.fullName}</span>
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function StateBody({ room, booking }: { room: RoomMatch; booking: Booking }) {
  const queryClient = useQueryClient();
  const pick = useMutation({
    mutationFn: (friend: RoomFriend) =>
      api.bookings.roomPick(booking.id, {
        travellerId: booking.travellers[0]?.id ?? "",
        friendTravellerId: friend.travellerId,
      }),
    onSuccess: async (next) => {
      // A read that started before the pick must not put the old state back.
      await queryClient.cancelQueries({ queryKey: queryKeys.me.trip(booking.id), exact: true });
      queryClient.setQueryData<Booking>(queryKeys.me.trip(booking.id), (current) =>
        current ? { ...current, room: next } : current,
      );
      // Only the list: refetching this booking right away could race the server and undo the new state.
      void queryClient.invalidateQueries({ queryKey: queryKeys.me.trips, exact: true });
    },
  });
  useUnauthorizedRedirect(pick.error);
  const shown = pick.data ?? room;
  const error = pick.isError ? <FormAlert>{getErrorMessage(pick.error)}</FormAlert> : null;

  switch (shown.state) {
    case "not_open":
      return (
        <div className="flex flex-col gap-3">
          <Clock aria-hidden="true" className="size-8 text-muted" />
          <h2 className="text-2xl">Picks aren&apos;t open yet</h2>
          <p className="text-muted">
            {shown.opensAt
              ? `You can pick a friend from ${formatCairoDateTime(shown.opensAt)}.`
              : "We'll let you know when picks open."}
          </p>
        </div>
      );
    case "open":
      return (
        <div className="flex flex-col gap-4">
          {error}
          <PickList room={shown} pending={pick.isPending} onPick={(friend) => pick.mutate(friend)} />
        </div>
      );
    case "pending":
      return (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h2 className="text-2xl break-words">
              Waiting for {shown.pickedFriend ? firstName(shown.pickedFriend.fullName) : "your friend"} to pick you back
            </h2>
            <Badge tone="neutral">
              <Clock aria-hidden="true" className="size-3" />
              Pending
            </Badge>
          </div>
          <p className="text-muted">It&apos;s a match when they pick you too.</p>
          {shown.pickedFriend ? <FriendCard friend={shown.pickedFriend} note="You picked them" /> : null}
        </div>
      );
    case "matched":
      return (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h2 className="text-2xl break-words">
              It&apos;s a match{shown.matchedWith ? ` with ${firstName(shown.matchedWith.fullName)}` : ""}
            </h2>
            <Badge tone="success">
              <Check aria-hidden="true" className="size-3" />
              Matched
            </Badge>
          </div>
          <p className="text-muted">You picked each other, so you&apos;ll share a room.</p>
          {shown.matchedWith ? <FriendCard friend={shown.matchedWith} note="Your roommate" /> : null}
        </div>
      );
    case "declined":
      return (
        <div className="flex flex-col gap-4">
          {shown.pickedFriend ? (
            <FormAlert tone="info">
              {firstName(shown.pickedFriend.fullName)} matched with someone else. Pick again.
            </FormAlert>
          ) : null}
          {error}
          <PickList room={shown} pending={pick.isPending} onPick={(friend) => pick.mutate(friend)} />
        </div>
      );
    case "closed":
      return (
        <div className="flex flex-col gap-4">
          <Lock aria-hidden="true" className="size-8 text-muted" />
          <h2 className="text-2xl">Picks are closed</h2>
          {shown.matchedWith ? (
            <FriendCard friend={shown.matchedWith} note="Your roommate" />
          ) : (
            <p className="text-muted">The team will share the room list before the trip.</p>
          )}
        </div>
      );
  }
}

function HowItWorks({ room }: { room: RoomMatch }) {
  const steps = [
    room.peerLimit > 1
      ? `Pick up to ${room.peerLimit} friends who are booked on this trip.`
      : "Pick one friend who is booked on this trip.",
    "It counts when you both pick each other.",
  ];
  return (
    <Card className="flex flex-col gap-4 lg:sticky lg:top-28">
      <h2 className="font-sans text-xs font-semibold tracking-[0.2em] text-muted uppercase">How it works</h2>
      <ol className="flex flex-col gap-3">
        {steps.map((step, i) => (
          <li key={step} className="flex gap-3">
            <span
              aria-hidden="true"
              className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xs font-semibold"
            >
              {i + 1}
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
      {room.opensAt || room.closesAt ? (
        <dl className="flex flex-col gap-2 border-t border-line pt-4 text-sm">
          {room.opensAt ? (
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Opens</dt>
              <dd className="text-end">{formatCairoDateTime(room.opensAt)}</dd>
            </div>
          ) : null}
          {room.closesAt ? (
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Closes</dt>
              <dd className="text-end">{formatCairoDateTime(room.closesAt)}</dd>
            </div>
          ) : null}
        </dl>
      ) : null}
      <p className="text-xs text-muted">TripIt can close picks early.</p>
    </Card>
  );
}

/** Mock mode only: `?state=<room state>` shows any of the six states (README cheat sheet). */
function useMockRoom(state: string | null): RoomMatch | null {
  const [room, setRoom] = useState<RoomMatch | null>(null);
  useEffect(() => {
    if (!USE_MOCK || !state || !STATES.includes(state as RoomMatchState)) return;
    let alive = true;
    void import("@/lib/api/mock").then((mock) => {
      if (alive) setRoom(mock.MOCK_ROOM_SCENARIOS[state as RoomMatchState]);
    });
    return () => {
      alive = false;
    };
  }, [state]);
  return room;
}

/** WEB-80..83: Room with a friend, after booking only (never in the booking flow). */
export function RoomWithFriend({ bookingId, mockState }: { bookingId: string | null; mockState: string | null }) {
  const { booking, query, empty } = useBookingParam(bookingId, (b) => b.room !== null);
  const trip = useQuery({
    queryKey: queryKeys.trips.detail(booking?.tripSlug ?? "none"),
    queryFn: () => api.trips.get(booking?.tripSlug as string),
    enabled: Boolean(booking?.tripSlug),
  });
  const mockRoom = useMockRoom(mockState);
  useUnauthorizedRedirect(query.error);

  const room = mockRoom ?? booking?.room ?? null;
  let body: ReactNode;
  if (query.isPending) {
    body = <Skeleton className="h-72 w-full" />;
  } else if (query.isError) {
    body = <ErrorState error={query.error} onRetry={() => void query.refetch()} />;
  } else if (empty || !booking || !room) {
    // WEB-80: only shown when the trip has it switched on.
    body = (
      <EmptyState
        icon={<Heart className="size-8" />}
        title="Room with a friend isn't on for this trip"
        action={<ButtonLink href={booking ? manageHref(booking) : "/my"}>Back to My trips</ButtonLink>}
      />
    );
  } else {
    body = (
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <Card className="sm:p-8">
          <StateBody key={`${booking.id}-${room.state}`} room={room} booking={booking} />
        </Card>
        <HowItWorks room={room} />
      </div>
    );
  }

  const badge = room ? stateBadge(room) : null;
  return (
    <section className="container-page py-8 sm:py-12">
      <Link
        href={booking ? manageHref(booking) : "/my"}
        className="inline-flex items-center gap-2 text-sm text-muted hover:text-text"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        My trips
      </Link>
      <h1 className="mt-4 text-5xl sm:text-6xl">Room with a friend</h1>
      {booking ? (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <p className="text-sm break-words">
            {booking.tripName}
            {trip.data ? ` · ${tripDatesLabel(trip.data.startDate, trip.data.endDate)}` : ""}
          </p>
          {badge ? <Badge tone={badge.tone}>{badge.label}</Badge> : null}
        </div>
      ) : null}
      <div className="mt-8">{body}</div>
    </section>
  );
}
