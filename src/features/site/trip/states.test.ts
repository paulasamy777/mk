import { describe, expect, it } from "vitest";
import type { TripSummary } from "@/types";
import { schoolCodeParam } from "./school-gate";
import { bookHref, canBook, displayState, isSoldOut, spotsLeftLabel } from "./states";
import { lateFeeText, payInFullOffer, priceUnitLabel, refundRows } from "./trip";

type StateInput = Pick<TripSummary, "bookingState" | "seats">;
const seats = (soldOut: boolean, left: number | null, showSpotsLeft = left !== null): TripSummary["seats"] => ({
  soldOut,
  left,
  showSpotsLeft,
});

describe("trip states (WEB-36)", () => {
  it("never shows sold out while seats remain", () => {
    const trip: StateInput = { bookingState: "sold_out", seats: seats(true, 3) };
    expect(isSoldOut(trip)).toBe(false);
    expect(displayState(trip)).toBe("open");
    expect(canBook(trip)).toBe(true);
  });
  it("shows sold out when no seats remain", () => {
    expect(displayState({ bookingState: "open", seats: seats(true, 0) })).toBe("sold_out");
    expect(displayState({ bookingState: "sold_out", seats: seats(true, null, false) })).toBe("sold_out");
  });
  it("keeps closing soon bookable and closed not bookable", () => {
    expect(canBook({ bookingState: "closing_soon", seats: seats(false, null) })).toBe(true);
    expect(canBook({ bookingState: "closed", seats: seats(false, 10) })).toBe(false);
  });
  it("shows spots left only when the switch is on and seats remain", () => {
    expect(spotsLeftLabel(seats(false, 4, true))).toBe("4 seats left");
    expect(spotsLeftLabel(seats(false, 1, true))).toBe("1 seat left");
    expect(spotsLeftLabel(seats(false, 4, false))).toBeNull();
    expect(spotsLeftLabel(seats(true, 0, true))).toBeNull();
  });
});

describe("hand-off to the booking flow (Dev B)", () => {
  it("links to /book/<slug>/who and carries the school code", () => {
    expect(bookHref("fayoum-desert-escape")).toBe("/book/fayoum-desert-escape/who");
    expect(bookHref("fayoum-desert-escape", "RIVERSIDE27")).toBe("/book/fayoum-desert-escape/who?code=RIVERSIDE27");
  });
});

describe("school-only trip gate (WEB-25)", () => {
  it("normalises the code from the URL", () => {
    expect(schoolCodeParam(" riverside27 ")).toBe("RIVERSIDE27");
  });
  it("ignores missing, repeated or odd values", () => {
    expect(schoolCodeParam(undefined)).toBeNull();
    expect(schoolCodeParam(["A", "B"])).toBeNull();
    expect(schoolCodeParam("<script>")).toBeNull();
    expect(schoolCodeParam("")).toBeNull();
  });
});

describe("trip page wording and money", () => {
  it('says "per student" on school trips and "per person" on open trips (WEB-32)', () => {
    expect(priceUnitLabel("per_student")).toBe("per student");
    expect(priceUnitLabel("per_person")).toBe("per person");
  });
  it("computes the pay-in-full saving in integer piastres (WEB-34)", () => {
    const offer = payInFullOffer({
      price: 1_450_000,
      paymentOptions: { payInFull: true, deposit: true },
      discounts: { payInFull: { kind: "percent", value: 5 }, sibling: null },
    });
    expect(offer).toEqual({ price: 1_377_500, saving: 72_500 });
  });
  it("describes the trip's late fee, never a card fee (WEB-33)", () => {
    expect(lateFeeText({ kind: "none" })).toBeNull();
    expect(lateFeeText({ kind: "fixed", amount: 20_000, graceDays: 3 })).toBe(
      "If an installment is paid more than 3 days after its due date, a one-time fee of EGP 200 is added.",
    );
  });
  it("lists refund tiers with no gap down to departure (WEB-35)", () => {
    const rows = refundRows(
      [
        { minDaysBeforeDeparture: 30, refundPercent: 100 },
        { minDaysBeforeDeparture: 14, refundPercent: 50 },
      ],
      "2027-03-12",
    );
    expect(rows.map((r) => r.refund)).toEqual(["Full refund", "50% refund", "No refund"]);
    expect(rows[0].when).toBe("Until 10 Feb 2027");
  });
});
