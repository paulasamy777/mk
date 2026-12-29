import type { EstimateRules } from "@/types";

const rule = (
  destinationId: string,
  destinationName: string,
  days: number,
  minSize: number | null,
  maxSize: number | null,
  price: number,
) => ({
  id: `rule-${destinationId}-${days}-${minSize ?? "any"}`,
  destinationId,
  destinationName,
  days,
  minSize,
  maxSize,
  price,
});

/** Plan a Trip prices (DSH-130 / WEB-101), in piastres for one student and the whole trip. */
export const mockEstimateRules: EstimateRules = {
  rules: [
    rule("ain-sokhna", "Ain Sokhna", 1, null, null, 290_000),
    rule("ain-sokhna", "Ain Sokhna", 2, 30, 50, 580_000),
    rule("ain-sokhna", "Ain Sokhna", 2, null, null, 610_000),
    rule("ain-sokhna", "Ain Sokhna", 3, null, null, 870_000),
    rule("fayoum", "Fayoum", 2, null, null, 900_000),
    rule("fayoum", "Fayoum", 3, null, null, 1_300_000),
    rule("ras-sudr", "Ras Sudr", 4, null, null, 1_520_000),
  ],
  adjustments: {
    under30: 12,
    over80: -6,
    peak: 8,
    peakMonths: [3, 4],
    range: 6,
  },
  extras: [
    { id: "extra-photographer", name: "Trip photographer", perStudent: 25_000 },
    { id: "extra-quad", name: "Quad biking", perStudent: 60_000 },
  ],
};
