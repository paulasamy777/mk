import type { EstimateInput, EstimateResult, EstimateRules } from "@/types";
import { SOMEWHERE_ELSE } from "@/types";

const POUND = 100;
const toPound = (piastres: number) => Math.round(piastres / POUND) * POUND;

/**
 * Plan a Trip live estimate (WEB-101, WEB-102). The dashboard shows the same range for the same answers:
 * `src/lib/estimate.ts` in the CRM repository has the same steps. Change both together.
 */
export function calculateEstimate(
  { rules, adjustments, extras }: EstimateRules,
  input: EstimateInput,
): EstimateResult {
  if (input.destinationId === SOMEWHERE_ELSE) return { kind: "on_request" };
  const { groupSize, days, month } = input;
  const fits = rules.filter(
    (rule) =>
      rule.destinationId === input.destinationId &&
      rule.days === days &&
      (rule.minSize ?? 0) <= groupSize &&
      groupSize <= (rule.maxSize ?? Infinity),
  );
  // A rule for a size wins over one for any size.
  const rule =
    fits.find((item) => item.minSize !== null || item.maxSize !== null) ??
    fits[0];
  if (!rule) return { kind: "on_request" };

  const percent =
    (groupSize < 30 ? adjustments.under30 : 0) +
    (groupSize > 80 ? adjustments.over80 : 0) +
    (month !== null && adjustments.peakMonths.includes(month)
      ? adjustments.peak
      : 0);
  const middle = (rule.price * (100 + percent)) / 100;
  const more = extras
    .filter((extra) => input.extraIds.includes(extra.id))
    .reduce((sum, extra) => sum + extra.perStudent, 0);
  const side = (range: number) =>
    toPound((middle * (100 + range)) / 100) + more;
  return {
    kind: "estimate",
    low: side(-adjustments.range),
    high: side(adjustments.range),
  };
}
