"use client";

import { useQuery } from "@tanstack/react-query";
import { api, queryKeys } from "@/lib/api";
import { calculateEstimate } from "@/lib/estimate";
import type { EstimateResult, EstimateRule } from "@/types";
import { estimateInput } from "./plan";
import { usePlanStore } from "./planStore";

export type LiveEstimate =
  | { kind: "empty" }
  | { kind: "loading" }
  | { kind: "error" }
  | EstimateResult;

/** Estimate rules from the dashboard (WEB-101). Shared by the panel, the bar and the extras step. */
export function useEstimateRules() {
  return useQuery({
    queryKey: queryKeys.plan.estimateRules,
    queryFn: () => api.plan.estimateRules(),
    staleTime: 10 * 60_000,
  });
}

/** The live estimate for the current answers (WEB-101, WEB-102). Recomputed on every change. */
export function useLiveEstimate(): { estimate: LiveEstimate; rules: EstimateRule[] } {
  const draft = usePlanStore((s) => s.draft);
  const rules = useEstimateRules();
  const input = estimateInput(draft);
  const list = rules.data ?? [];

  if (!input) return { estimate: { kind: "empty" }, rules: list };
  // "Somewhere else" never needs the rules: it is always priced on request.
  if (input.destinationId !== "somewhere_else") {
    if (rules.isPending) return { estimate: { kind: "loading" }, rules: list };
    if (rules.isError) return { estimate: { kind: "error" }, rules: list };
  }
  return { estimate: calculateEstimate(list, input), rules: list };
}
