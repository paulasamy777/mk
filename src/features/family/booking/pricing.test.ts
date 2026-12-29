import { describe, expect, it } from "vitest";
import type { Trip } from "@/types";
import { estimateSummary, fullDiscount } from "./pricing";

const trip = {
  price: 1_190_000,
  priceUnit: "per_person",
  addons: [{ id: "jet", name: "Jet ski session", price: 90_000 }],
  plans: [{ id: "plan", name: "Plan", deposit: 400_000, installments: [{ amount: 790_000, dueDate: "2027-01-07" }] }],
  paymentOptions: { deposit: true, payInFull: true },
  discounts: { payInFull: { kind: "percent", value: 5 }, sibling: { kind: "fixed", value: 50_000, stacksWithPayInFull: false } },
} as unknown as Trip;

describe("the booking summary before the booking exists", () => {
  it("takes the pay-in-full discount off, and counts the add-ons", () => {
    expect(estimateSummary(trip, 1, ["jet"], "full", null)).toMatchObject({ total: 1_220_500, dueNow: 1_220_500 });
    expect(estimateSummary(trip, 1, ["jet"], "deposit", "plan")).toMatchObject({ total: 1_280_000, dueNow: 490_000 });
  });

  it("gives a sibling the better of the two discounts, or both when they go together", () => {
    expect(fullDiscount(trip, true)).toBe(59_500);
    const both = { ...trip, discounts: { ...trip.discounts, sibling: { kind: "fixed", value: 50_000, stacksWithPayInFull: true } } } as Trip;
    expect([fullDiscount(both, false), fullDiscount(both, true)]).toEqual([59_500, 109_500]);
  });
});
