import type { z } from "zod";
import { isApiError } from "@/lib/api";

export type FieldErrors = Record<string, string>;

/** First message per field from a failed zod parse. Nested paths are joined with dots ("guardian.whatsapp"). */
export function zodFieldErrors(error: z.ZodError): FieldErrors {
  const result: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.map(String).join(".");
    if (key && !(key in result)) result[key] = issue.message;
  }
  return result;
}

/** SRS 7.3: map the API's `fields` to inline errors. Empty when the error has none. */
export function apiFieldErrors(error: unknown): FieldErrors {
  return isApiError(error) ? { ...error.fields } : {};
}

/** True when the API error carries at least one field error we can show inline. */
export function hasFieldErrors(error: unknown): boolean {
  return Object.keys(apiFieldErrors(error)).length > 0;
}
