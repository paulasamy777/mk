import type { EstimateInput, EstimateResult, EstimateRule } from "@/types";
import { SOMEWHERE_ELSE } from "@/types";

/**
 * Plan a Trip live estimate (WEB-101, WEB-102). Pure function so the sticky
 * estimate bar can recompute on every keystroke.
 */
export function calculateEstimate(rules: EstimateRule[], input: EstimateInput): EstimateResult {
  if (input.destinationId === SOMEWHERE_ELSE) return { kind: "on_request" };

  const rule = rules.find((r) => r.destinationId === input.destinationId);
  if (!rule) return { kind: "on_request" };

  if (input.days < rule.minDays || input.days > rule.maxDays) {
    return { kind: "unavailable", reason: `Choose ${rule.minDays} to ${rule.maxDays} days.` };
  }

  const band = rule.bands.find(
    (b) => input.groupSize >= b.minSize && (b.maxSize === null || input.groupSize <= b.maxSize),
  );
  if (!band) {
    const smallest = Math.min(...rule.bands.map((b) => b.minSize));
    return { kind: "unavailable", reason: `Groups start at ${smallest} students.` };
  }

  const extras = rule.extras
    .filter((extra) => input.extraIds.includes(extra.id))
    .reduce((sum, extra) => sum + extra.perStudent, 0);

  const perStudent = band.perStudentPerDay * input.days + extras;
  return { kind: "estimate", perStudent, total: perStudent * input.groupSize };
}
