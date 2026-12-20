import { z } from "zod";

/**
 * Server-only environment, validated with zod on first use. Never import this from a
 * Client Component: these values must not reach the browser bundle (ENG-05).
 */
const schema = z.object({
  /** Shared with the API for the signed revalidate call (WEB-05). At least 32 characters. */
  REVALIDATE_SECRET: z.string().min(32).optional(),
});

export type ServerEnv = z.infer<typeof schema>;

/**
 * Returns the validated values, or null for a value that is missing or too weak, so the
 * revalidate route answers "not configured" instead of accepting a guessable secret.
 */
export function getServerEnv(): ServerEnv {
  const parsed = schema.safeParse({ REVALIDATE_SECRET: process.env.REVALIDATE_SECRET || undefined });
  if (!parsed.success) {
    console.error("[env] REVALIDATE_SECRET is set but shorter than 32 characters; revalidation is off.");
    return { REVALIDATE_SECRET: undefined };
  }
  return parsed.data;
}
