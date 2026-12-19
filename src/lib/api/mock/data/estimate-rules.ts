import type { EstimateRule } from "@/types";

/** Plan a Trip estimate rules (DSH-130 / WEB-101). Per-student per-day prices in piastres. */
export const mockEstimateRules: EstimateRule[] = [
  {
    id: "rule-sokhna",
    destinationId: "ain-sokhna",
    destinationName: "Ain Sokhna",
    minDays: 1,
    maxDays: 4,
    bands: [
      { minSize: 20, maxSize: 39, perStudentPerDay: 320000 },
      { minSize: 40, maxSize: 79, perStudentPerDay: 290000 },
      { minSize: 80, maxSize: null, perStudentPerDay: 260000 },
    ],
    extras: [
      { id: "extra-photographer", name: "Trip photographer", perStudent: 25000 },
      { id: "extra-yacht", name: "Yacht day", perStudent: 90000 },
    ],
  },
  {
    id: "rule-fayoum",
    destinationId: "fayoum",
    destinationName: "Fayoum",
    minDays: 1,
    maxDays: 3,
    bands: [
      { minSize: 20, maxSize: 49, perStudentPerDay: 450000 },
      { minSize: 50, maxSize: null, perStudentPerDay: 410000 },
    ],
    extras: [
      { id: "extra-photographer", name: "Trip photographer", perStudent: 25000 },
      { id: "extra-quad", name: "Quad biking", perStudent: 60000 },
    ],
  },
  {
    id: "rule-ras-sudr",
    destinationId: "ras-sudr",
    destinationName: "Ras Sudr",
    minDays: 2,
    maxDays: 4,
    bands: [{ minSize: 25, maxSize: null, perStudentPerDay: 330000 }],
    extras: [{ id: "extra-kite", name: "Kitesurf lesson", perStudent: 120000 }],
  },
];
