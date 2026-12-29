"use client";

import { useQuery } from "@tanstack/react-query";
import { api, queryKeys } from "@/lib/api";
import { calculateEstimate } from "@/lib/estimate";
import type { EstimateExtra, EstimateResult } from "@/types";
import { estimateInput } from "./plan";
import { usePlanStore } from "./planStore";

export type LiveEstimate =
  { kind: "empty" } | { kind: "loading" } | { kind: "error" } | EstimateResult;

/** Estimate rules from the dashboard (WEB-101). Shared by the panel, the bar and the extras step. */
export function useEstimateRules() {
  return useQuery({
    queryKey: queryKeys.plan.estimateRules,
    queryFn: () => api.plan.estimateRules(),
    staleTime: 10 * 60_000,
  });
}

/** The live estimate for the current answers (WEB-101, WEB-102). Recomputed on every change. */
export function useLiveEstimate(): {
  estimate: LiveEstimate;
  extras: EstimateExtra[];
} {
  const draft = usePlanStore((s) => s.draft);
  const rules = useEstimateRules();
  const input = estimateInput(draft);
  // The names of what the school picked.
  const extras = (rules.data?.extras ?? []).filter((extra) =>
    draft.extraIds.includes(extra.id),
  );

  if (!input) return { estimate: { kind: "empty" }, extras };
  // "Somewhere else" never needs the rules: it is always priced on request.
  if (input.destinationId === "somewhere_else")
    return { estimate: { kind: "on_request" }, extras };
  if (rules.isPending) return { estimate: { kind: "loading" }, extras };
  if (rules.isError) return { estimate: { kind: "error" }, extras };
  return { estimate: calculateEstimate(rules.data, input), extras };
}
