import { getErrorMessage, isApiError } from "@/lib/api";
import type { TravellerDraft } from "@/stores/bookingDraftStore";
import type { FieldErrors } from "../forms/fieldErrors";

export interface CreateErrorResult {
  /** The step to reopen so the family can fix it. */
  step: 1 | 2;
  travellerErrors: FieldErrors;
  stepTwoErrors: FieldErrors;
  message: string;
  /** The trip filled up or closed while the family was booking (409 sold_out / booking_closed). */
  unavailable: "sold_out" | "closed" | null;
}

/**
 * Maps a POST /bookings error onto the form (SRS 7.3). A duplicate traveller (409 duplicate_student, WEB-51)
 * is shown on the right traveller in step 1: `travellers.<i>.idNumber` names it; a bare `idNumber`
 * is unambiguous only when there is one traveller.
 */
export function mapCreateError(error: unknown, travellers: TravellerDraft[]): CreateErrorResult {
  const message = getErrorMessage(error);
  const result: CreateErrorResult = { step: 2, travellerErrors: {}, stepTwoErrors: {}, message, unavailable: null };
  if (!isApiError(error)) return result;

  if (error.code === "sold_out") return { ...result, unavailable: "sold_out" };
  if (error.code === "booking_closed") return { ...result, unavailable: "closed" };

  for (const [key, value] of Object.entries(error.fields)) {
    const indexed = /^travellers\.(\d+)\.(.+)$/.exec(key);
    const traveller = indexed ? travellers[Number(indexed[1])] : travellers.length === 1 ? travellers[0] : undefined;
    const field = indexed ? indexed[2] : key;
    const isTravellerField =
      indexed !== null ||
      ["fullName", "dateOfBirth", "gender", "nationality", "idType", "idNumber", "email", "grade", "school"].includes(
        key,
      );
    if (isTravellerField && traveller) result.travellerErrors[`${traveller.draftId}.${field}`] = value;
    else if (!isTravellerField) result.stepTwoErrors[key] = value;
  }
  if (error.code === "duplicate_student" || Object.keys(result.travellerErrors).length > 0) result.step = 1;
  return result;
}
