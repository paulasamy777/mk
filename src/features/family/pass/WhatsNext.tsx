import { CalendarDays, Check, FileText, Heart, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { formatCairoDate, formatEgpFromPiastres } from "@/lib/format";
import type { Booking, RoomMatchState } from "@/types";

interface NextItem {
  icon: LucideIcon;
  title: string;
  detail: string;
  href: string;
  action: string;
  done?: boolean;
}

const ROOM_NEXT: Record<RoomMatchState, (opens: string | null) => string> = {
  not_open: (opens) => (opens ? `Opens ${formatCairoDate(opens)} in My trips.` : "Opens later in My trips."),
  open: () => "Pick a friend to share a room with in My trips.",
  declined: () => "Your friend matched with someone else. Pick again in My trips.",
  pending: () => "Waiting for your friend to pick you back.",
  matched: () => "You're sharing a room with your friend.",
  closed: () => "Picks are closed.",
};

/** Links into My trips for one booking. */
export const manageHref = (booking: Pick<Booking, "id">) => `/my?booking=${encodeURIComponent(booking.id)}`;
export const roomHref = (booking: Pick<Booking, "id">) => `/my/room?booking=${encodeURIComponent(booking.id)}`;
export const idUploadHref = (booking: Pick<Booking, "id">) => `/my/id-upload?booking=${encodeURIComponent(booking.id)}`;

/** WEB-60 "what happens next": next installment, ID upload, Room with a friend (when the trip has it), the slip. */
export function whatsNextItems(booking: Booking): NextItem[] {
  const items: NextItem[] = [];
  const next = booking.installments.find((i) => i.status !== "paid");
  if (next) {
    items.push({
      icon: CalendarDays,
      title: `${next.label} · ${formatEgpFromPiastres(next.amount + next.lateFee)}`,
      detail: `Due ${formatCairoDate(next.dueDate)}.`,
      href: manageHref(booking),
      action: "Pay early",
    });
  }
  const docToDo = booking.documents.find((d) => d.status === "missing" || d.status === "rejected");
  if (docToDo) {
    items.push({
      icon: FileText,
      title: docToDo.status === "rejected" ? "Retake the ID or passport photo" : "Upload a National ID or passport",
      detail: docToDo.deadline ? `Due ${formatCairoDate(docToDo.deadline)}.` : "Needed before the trip.",
      href: idUploadHref(booking),
      action: docToDo.status === "rejected" ? "Retake" : "Upload",
    });
  }
  if (booking.room) {
    const opens = booking.room.opensAt;
    items.push({
      icon: Heart,
      title: "Room with a friend",
      detail: ROOM_NEXT[booking.room.state](opens),
      href: roomHref(booking),
      action: "How it works",
    });
  }
  if (booking.permission.status === "signed" && booking.permission.signedByName) {
    items.push({
      icon: Check,
      title: "Permission slip",
      detail: `Signed by ${booking.permission.signedByName}${
        booking.permission.signedAt ? ` on ${formatCairoDate(booking.permission.signedAt)}` : ""
      }.`,
      href: manageHref(booking),
      action: "View",
      done: true,
    });
  }
  return items;
}

export function WhatsNext({ booking }: { booking: Booking }) {
  const items = whatsNextItems(booking);
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="whats-next">
      <h2 id="whats-next" className="font-sans text-xs font-semibold tracking-[0.2em] text-muted uppercase">
        What&apos;s next
      </h2>
      <ul className="mt-3 divide-y divide-line">
        {items.map((item) => (
          <li key={item.title} className="flex items-center gap-4 py-4">
            <span
              aria-hidden="true"
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-2"
            >
              <item.icon className={item.done ? "size-5 text-success" : "size-5 text-yellow"} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold break-words">{item.title}</span>
              <span className="block text-sm text-muted">{item.detail}</span>
            </span>
            <Link
              href={item.href}
              className="shrink-0 text-sm font-semibold text-yellow underline-offset-4 hover:underline"
            >
              {item.action}
              <span className="sr-only">: {item.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
