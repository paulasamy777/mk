import type { Piastres } from "./common";

/** Group-size band inside an estimate rule (DSH-130 / WEB-101). */
export interface GroupSizeBand {
  minSize: number;
  /** null = no upper limit. */
  maxSize: number | null;
  /** Price per student per day for this band. */
  perStudentPerDay: Piastres;
}

export interface EstimateExtra {
  id: string;
  name: string;
  perStudent: Piastres;
}

/** One Plan a Trip estimate rule, managed in Dashboard → Settings → Estimate rules. */
export interface EstimateRule {
  id: string;
  destinationId: string;
  destinationName: string;
  minDays: number;
  maxDays: number;
  bands: GroupSizeBand[];
  extras: EstimateExtra[];
}

/** Sentinel destination for WEB-102. Its estimate reads "Priced on request". */
export const SOMEWHERE_ELSE = "somewhere_else" as const;

export interface EstimateInput {
  destinationId: string | typeof SOMEWHERE_ELSE;
  days: number;
  groupSize: number;
  extraIds: string[];
}

export type EstimateResult =
  | { kind: "estimate"; perStudent: Piastres; total: Piastres }
  | { kind: "on_request" }
  | { kind: "unavailable"; reason: string };

/** POST /plan-requests body (WEB-100..103). */
export interface PlanRequestInput {
  school: string;
  destinationId: string | null;
  /** Required when destinationId is null ("Somewhere else"). */
  customDestination: string | null;
  preferredMonth: string;
  days: number;
  groupSize: number;
  budgetPerStudent: number | null;
  extraIds: string[];
  contact: { name: string; role: string; email: string; phone: string };
  notes: string;
}
