import { z } from "zod";

/** WEB-74: a cancellation request always has a reason. */
export const cancellationReasonSchema = z
  .string()
  .trim()
  .min(10, "Tell us a bit more, at least 10 characters.")
  .max(1000, "Keep it under 1,000 characters.");
