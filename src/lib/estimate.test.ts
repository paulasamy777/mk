import { describe, expect, it } from "vitest";
import { mockEstimateRules } from "@/lib/api/mock/data/estimate-rules";
import { SOMEWHERE_ELSE } from "@/types";
import { calculateEstimate } from "./estimate";

describe("Plan a Trip live estimate (WEB-101, WEB-102)", () => {
  it('prices "Somewhere else" on request', () => {
    expect(calculateEstimate(mockEstimateRules, { destinationId: SOMEWHERE_ELSE, days: 2, groupSize: 40, extraIds: [] })).toEqual({
      kind: "on_request",
    });
  });

  it("uses the group-size band, the number of days and the extras", () => {
    const result = calculateEstimate(mockEstimateRules, {
      destinationId: "ain-sokhna",
      days: 2,
      groupSize: 40,
      extraIds: ["extra-photographer"],
    });
    // 40 students → band 290,000 piastres per student per day; 2 days + 25,000 photographer.
    expect(result).toEqual({ kind: "estimate", perStudent: 605_000, total: 605_000 * 40 });
  });

  it("moves to the next band at the boundary", () => {
    const at39 = calculateEstimate(mockEstimateRules, { destinationId: "ain-sokhna", days: 1, groupSize: 39, extraIds: [] });
    const at40 = calculateEstimate(mockEstimateRules, { destinationId: "ain-sokhna", days: 1, groupSize: 40, extraIds: [] });
    expect(at39).toMatchObject({ perStudent: 320_000 });
    expect(at40).toMatchObject({ perStudent: 290_000 });
  });

  it("explains a trip length outside the rule", () => {
    expect(calculateEstimate(mockEstimateRules, { destinationId: "fayoum", days: 5, groupSize: 30, extraIds: [] })).toEqual({
      kind: "unavailable",
      reason: "Choose 1 to 3 days.",
    });
  });

  it("explains a group smaller than the first band", () => {
    expect(calculateEstimate(mockEstimateRules, { destinationId: "fayoum", days: 1, groupSize: 5, extraIds: [] })).toEqual({
      kind: "unavailable",
      reason: "Groups start at 20 students.",
    });
  });

  it("always returns integer piastres", () => {
    const result = calculateEstimate(mockEstimateRules, { destinationId: "fayoum", days: 3, groupSize: 57, extraIds: ["extra-quad"] });
    expect(result.kind).toBe("estimate");
    if (result.kind === "estimate") {
      expect(Number.isInteger(result.perStudent)).toBe(true);
      expect(Number.isInteger(result.total)).toBe(true);
    }
  });
});
