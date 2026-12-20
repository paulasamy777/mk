import type { TravellerDraft } from "@/stores/bookingDraftStore";
import type { EmergencyContact, TravellerHealth } from "@/types";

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
