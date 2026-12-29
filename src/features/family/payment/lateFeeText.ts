import { formatEgpFromPiastres } from "@/lib/format";
import type { LateFeeRule } from "@/types";

const days = (n: number) => `${n} day${n === 1 ? "" : "s"}`;

/** The trip's late-fee rule in one sentence (WEB-33, PAY-04). null when the trip has none. */
export function lateFeeText(rule: LateFeeRule): string | null {
  switch (rule.kind) {
    case "none":
      return null;
    case "fixed":
      return `Late fee: ${formatEgpFromPiastres(rule.amount)} if an installment is ${days(rule.graceDays + 1)} past its due date.`;
    case "percentage": {
      const cap =
        rule.cap !== null ? `, up to ${formatEgpFromPiastres(rule.cap)}` : "";
      return `Late fee: ${rule.percent}% of the installment if it is ${days(rule.graceDays + 1)} past its due date${cap}.`;
    }
    case "growing": {
      const cap =
        rule.cap !== null ? `, up to ${formatEgpFromPiastres(rule.cap)}` : "";
      return `Late fee: ${formatEgpFromPiastres(rule.initial)} from ${days(rule.graceDays + 1)} after a due date, then ${formatEgpFromPiastres(rule.amount)} a ${rule.per}${cap}.`;
    }
  }
}
