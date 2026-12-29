"use client";

import { ChevronRight, FileText, Heart, Upload } from "lucide-react";
import Link from "next/link";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { formatCairoDate } from "@/lib/format";
import type { Booking, DocumentStatus, RoomMatchState } from "@/types";
import { useNow } from "../booking/useNow";
import { idUploadHref, roomHref } from "../pass/WhatsNext";
import { daysUntil } from "./dates";

const DOC_BADGE: Record<DocumentStatus, { label: string; tone: BadgeTone }> = {
  missing: { label: "Missing", tone: "error" },
  submitted: { label: "Waiting for review", tone: "neutral" },
  approved: { label: "Approved", tone: "success" },
  rejected: { label: "Retake needed", tone: "error" },
};

const ROOM_TEXT: Record<RoomMatchState, string> = {
  not_open: "Not open yet",
  open: "Open: pick a friend",
  pending: "Waiting for your friend",
  matched: "Matched",
  declined: "Pick again",
  closed: "Closed",
};

/** WEB-73 documents to-do with the deadline, and the Room with a friend pointer (WEB-80, only when on). */
export function ToDoCard({ booking }: { booking: Booking }) {
  const now = useNow(60_000);
  const docs = booking.documents;
  const room = booking.room;
  if (docs.length === 0 && !(room && booking.canManage)) return null;
  const left = docs.filter(
    (d) => d.status === "missing" || d.status === "rejected",
  ).length;

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-2xl">To do</h2>
        {left > 0 ? <Badge tone="yellow">{left} left</Badge> : null}
      </div>
      {docs.map((doc) => {
        const traveller = booking.travellers.find(
          (t) => t.id === doc.travellerId,
        );
        const days =
          doc.deadline && now !== null ? daysUntil(doc.deadline, now) : null;
        const todo = doc.status === "missing" || doc.status === "rejected";
        const badge = DOC_BADGE[doc.status];
        return (
          <div
            key={doc.id}
            className="flex flex-col gap-3 rounded-xl border border-line bg-surface-2 p-4"
          >
            <div className="flex items-start gap-3">
              <FileText
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0 text-muted"
              />
              <div className="min-w-0 flex-1">
                <p className="font-semibold break-words">
                  {doc.status === "rejected"
                    ? "Retake the National ID or passport"
                    : "Upload a National ID or passport"}
                </p>
                <p className="text-sm text-muted">
                  {[
                    booking.travellers.length > 1 ? traveller?.fullName : null,
                    doc.deadline
                      ? `Due ${formatCairoDate(doc.deadline)}`
                      : null,
                    todo && days !== null && days >= 0
                      ? `${days} days left`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                {doc.status === "rejected" && doc.rejection ? (
                  <p className="mt-1 text-sm text-error">
                    {doc.rejection.reason}
                  </p>
                ) : null}
              </div>
              <Badge tone={badge.tone}>{badge.label}</Badge>
            </div>
            {todo && booking.canManage ? (
              <ButtonLink
                href={`${idUploadHref(booking)}&traveller=${encodeURIComponent(doc.travellerId)}`}
                className="w-full"
                iconLeft={<Upload aria-hidden="true" className="size-4" />}
              >
                {doc.status === "rejected" ? "Retake now" : "Upload now"}
              </ButtonLink>
            ) : null}
          </div>
        );
      })}
      {room && booking.canManage ? (
        <Link
          href={roomHref(booking)}
          className="flex items-center gap-3 rounded-xl border border-line bg-surface-2 p-4 hover:border-muted"
        >
          <Heart aria-hidden="true" className="size-5 shrink-0 text-muted" />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">Room with a friend</span>
            <span className="block text-sm text-muted">
              {room.state === "not_open" && room.opensAt
                ? `Opens ${formatCairoDate(room.opensAt)}`
                : ROOM_TEXT[room.state]}
            </span>
          </span>
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-yellow">
            Details
            <ChevronRight aria-hidden="true" className="size-4" />
          </span>
        </Link>
      ) : null}
    </Card>
  );
}
