"use client";

import { create } from "zustand";
import type { SOMEWHERE_ELSE } from "@/types";
import type { KeyedPayload } from "./idempotency";

/**
 * Plan a Trip draft (WEB-100). One Zustand store so the stepper, the live estimate panel and
 * the phone estimate bar all read the same answers. Owner: Dev A.
 */

export type PlanStep = 1 | 2 | 3 | 4 | 5;
export const PLAN_STEP_COUNT = 5;

export interface PlanDraft {
  schoolName: string;
  schoolArea: string;
  /** A destination id from GET /site, SOMEWHERE_ELSE, or null when nothing is picked yet. */
  destinationId: string | typeof SOMEWHERE_ELSE | null;
  /** Free-text place when "Somewhere else" is picked (WEB-102). */
  customDestination: string;
  /** "2027-03" or "not_sure". */
  month: string | null;
  days: number | null;
  students: number;
  teachers: number;
  grade: string | null;
  /** Budget per student in whole EGP as typed, "" when left empty (optional). */
  budgetPerStudent: string;
  extraIds: string[];
  contactName: string;
  contactRole: string;
  contactEmail: string;
  contactPhone: string;
  notes: string;
}

export const initialPlanDraft: PlanDraft = {
  schoolName: "",
  schoolArea: "",
  destinationId: null,
  customDestination: "",
  month: null,
  days: null,
  students: 40,
  teachers: 4,
  grade: null,
  budgetPerStudent: "",
  extraIds: [],
  contactName: "",
  contactRole: "",
  contactEmail: "",
  contactPhone: "",
  notes: "",
};

interface PlanState {
  step: PlanStep;
  /** Highest step reached, so finished steps show "Edit" and later ones stay locked. */
  furthest: PlanStep;
  draft: PlanDraft;
  /** Idempotency-Key of the last submit attempt. Kept here so leaving step 5 and coming back reuses it. */
  submitKey: KeyedPayload | null;
  setSubmitKey: (key: KeyedPayload) => void;
  update: (patch: Partial<PlanDraft>) => void;
  toggleExtra: (id: string) => void;
  goTo: (step: PlanStep) => void;
  next: () => void;
  back: () => void;
  reset: () => void;
}

export const usePlanStore = create<PlanState>((set) => ({
  step: 1,
  furthest: 1,
  draft: initialPlanDraft,
  submitKey: null,
  setSubmitKey: (submitKey) => set({ submitKey }),
  update: (patch) => set((s) => ({ draft: { ...s.draft, ...patch } })),
  toggleExtra: (id) =>
    set((s) => ({
      draft: {
        ...s.draft,
        extraIds: s.draft.extraIds.includes(id)
          ? s.draft.extraIds.filter((x) => x !== id)
          : [...s.draft.extraIds, id],
      },
    })),
  goTo: (step) => set((s) => (step <= s.furthest ? { step } : s)),
  next: () =>
    set((s) => {
      const step = Math.min(PLAN_STEP_COUNT, s.step + 1) as PlanStep;
      return { step, furthest: Math.max(s.furthest, step) as PlanStep };
    }),
  back: () => set((s) => ({ step: Math.max(1, s.step - 1) as PlanStep })),
  reset: () =>
    set({ step: 1, furthest: 1, draft: initialPlanDraft, submitKey: null }),
}));
