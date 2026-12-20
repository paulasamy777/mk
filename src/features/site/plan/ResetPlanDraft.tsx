"use client";

import { useEffect } from "react";
import { usePlanStore } from "./planStore";

/** Clears the Plan a Trip answers once the request is sent, so a new plan starts fresh. */
export function ResetPlanDraft() {
  const reset = usePlanStore((s) => s.reset);
  useEffect(() => reset(), [reset]);
  return null;
}
