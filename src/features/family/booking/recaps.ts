import type { TravellerDraft } from "@/stores/bookingDraftStore";
import { formatCairoDate } from "@/lib/format";
import type { Booking, EmergencyContact, TravellerHealth } from "@/types";

/** "Malak Hassan · Grade 11 · Modern English School" (design 05/08 recap line). */
export function travellersRecap(travellers: TravellerDraft[]): string {
  return travellers.map((t) => [t.fullName, t.grade, t.school?.name].filter(Boolean).join(" · ")).join(", ");
}

/** "No conditions · Vegetarian · Mona Hassan" (design 08 recap line). */
export function healthRecap(health: TravellerHealth, contact: EmergencyContact): string {
  return [
    health.medical === "None" ? "No conditions" : "Medical note added",
    health.dietary === "None" ? "No food needs" : health.dietary,
    contact.name,
  ]
    .filter(Boolean)
    .join(" · ");
}

/** "Signed by Mona Hassan · 5 Dec 2026", plus "Pending permission" while the guardian has not signed. */
export function slipRecap(booking: Booking): string {
  const { permission } = booking;
  if (permission.status === "awaiting_booker" || !permission.signedByName) return "Not signed yet";
  const signed = [
    `Signed by ${permission.signedByName}`,
    permission.signedAt ? formatCairoDate(permission.signedAt) : null,
  ]
    .filter(Boolean)
    .join(" · ");
  return permission.status === "awaiting_guardian" ? `${signed} · Pending permission` : signed;
}
