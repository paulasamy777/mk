import type { TravellerDraft } from "@/stores/bookingDraftStore";

/** "Malak Hassan · Grade 11 · Modern English School" (design 05/08 recap line). */
export function travellersRecap(travellers: TravellerDraft[]): string {
  return travellers
    .map((t) => [t.fullName, t.grade, t.school?.name].filter(Boolean).join(" · "))
    .join(", ");
}
