import type { IsoDate, Piastres } from "./common";
import type { Meal } from "./trip";

/**
 * One price from Dashboard → Settings → Estimate rules (DSH-130, WEB-101): what one student pays for a
 * whole trip of this length, for a group of this size.
 */
export interface EstimateRule {
  id: string;
  destinationId: string;
  destinationName: string;
  days: number;
  /** Both null for any size. Only `maxSize` null for "81 or more". */
  minSize: number | null;
  maxSize: number | null;
  price: Piastres;
}

/** Percentages on top of every rule, for example 12 or -6. */
export interface EstimateAdjustments {
  under30: number;
  over80: number;
  peak: number;
  /** 1 to 12. */
  peakMonths: number[];
  /** The range that is shown is this many percent either side. */
  range: number;
}

export interface EstimateExtra {
  id: string;
  name: string;
  perStudent: Piastres;
}

export interface EstimateRules {
  rules: EstimateRule[];
  adjustments: EstimateAdjustments;
  extras: EstimateExtra[];
}

/** Sentinel destination for WEB-102. Its estimate reads "Priced on request". */
export const SOMEWHERE_ELSE = "somewhere_else" as const;

export interface EstimateInput {
  destinationId: string | typeof SOMEWHERE_ELSE;
  days: number;
  groupSize: number;
  extraIds: string[];
  /** 1 to 12, or null when the school is not sure yet. */
  month: number | null;
}

export type EstimateResult =
  { kind: "estimate"; low: Piastres; high: Piastres } | { kind: "on_request" };

/** POST /plan-requests body (WEB-100..103). */
export interface PlanRequestInput {
  school: string;
  destinationId: string | null;
  /** Required when destinationId is null ("Somewhere else"). */
  customDestination: string | null;
  preferredMonth: string;
  days: number;
  groupSize: number;
  teachers: number;
  grades: string;
  budgetPerStudent: number | null;
  extraIds: string[];
  contact: { name: string; role: string; email: string; phone: string };
  notes: string;
}

/** What a school sees when it opens the link of a quote (DSH-32). */
export interface Quote {
  schoolName: string;
  contactName: string;
  destination: string;
  version: number;
  status: "sent" | "changes_requested" | "approved";
  pricePerStudent: Piastres;
  students: number;
  freeTeacherSeats: number;
  total: Piastres;
  validUntil: IsoDate;
  /** The last day has passed, so it can't be approved any more. */
  isOver: boolean;
  installments: Array<{
    label: string;
    dueDate: IsoDate | null;
    amount: Piastres;
  }>;
  extras: Array<{ name: string; price: Piastres }>;
  days: Array<{
    title: string;
    stops: string[];
    meals: Meal[];
    overnight: string | null;
  }>;
  schoolNote: string | null;
}

export type QuoteAnswer =
  { answer: "approve" } | { answer: "changes"; note: string };
