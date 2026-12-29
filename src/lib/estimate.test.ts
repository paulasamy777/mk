import { describe, expect, it } from "vitest";
import { mockEstimateRules } from "@/lib/api/mock/data/estimate-rules";
import { SOMEWHERE_ELSE, type EstimateInput } from "@/types";
import { calculateEstimate } from "./estimate";

const estimate = (input: Partial<EstimateInput>) =>
  calculateEstimate(mockEstimateRules, {
    destinationId: "ain-sokhna",
    days: 2,
    groupSize: 60,
    extraIds: [],
    month: null,
    ...input,
  });

describe("Plan a Trip live estimate (WEB-101, WEB-102)", () => {
  it('prices "Somewhere else", and a trip without a rule, on request', () => {
    expect(estimate({ destinationId: SOMEWHERE_ELSE })).toEqual({
      kind: "on_request",
    });
    expect(estimate({ days: 9 })).toEqual({ kind: "on_request" });
    expect(estimate({ destinationId: "siwa" })).toEqual({ kind: "on_request" });
  });

  it("shows the range of the dashboard around the price of the rule", () => {
    expect(estimate({})).toEqual({
      kind: "estimate",
      low: 573_400,
      high: 646_600,
    });
  });

  it("prefers a rule for this group size over one for any size", () => {
    expect(estimate({ groupSize: 40 })).toEqual({
      kind: "estimate",
      low: 545_200,
      high: 614_800,
    });
    expect(estimate({ groupSize: 51 })).toEqual(estimate({}));
  });

  it("adds the percentages for small groups, big groups and peak months", () => {
    expect(estimate({ groupSize: 29 })).toEqual({
      kind: "estimate",
      low: 642_200,
      high: 724_200,
    });
    expect(estimate({ groupSize: 30, days: 3 })).toEqual(
      estimate({ groupSize: 80, days: 3 }),
    );
    expect(estimate({ groupSize: 81 })).toMatchObject({ low: 539_000 });
    expect(estimate({ month: 3 })).toMatchObject({ low: 619_300 });
  });

  it("adds the extras as they are, in whole piastres", () => {
    const result = estimate({ extraIds: ["extra-photographer", "extra-quad"] });
    expect(result).toEqual({
      kind: "estimate",
      low: 573_400 + 85_000,
      high: 646_600 + 85_000,
    });
  });
});
