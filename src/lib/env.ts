import { z } from "zod";

/**
 * Public env, validated once. NEXT_PUBLIC_* values are inlined at build time,
 * so they must be read with literal `process.env.NEXT_PUBLIC_X` access.
 */
const schema = z.object({
  NEXT_PUBLIC_API_URL: z.string().url().default("http://localhost:3001/api/v1"),
  NEXT_PUBLIC_USE_MOCK: z.enum(["true", "false"]).optional(),
});

const parsed = schema.safeParse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || undefined,
  NEXT_PUBLIC_USE_MOCK: process.env.NEXT_PUBLIC_USE_MOCK || undefined,
});

if (!parsed.success) {
  throw new Error(`Invalid environment variables: ${parsed.error.message}`);
}

/**
 * WEB-06: never show sample data in production by accident. The mock layer is on by default
 * only in development and tests; a production build uses it only when
 * NEXT_PUBLIC_USE_MOCK=true is set on purpose (for example a demo deploy before the API exists).
 */
const useMock =
  parsed.data.NEXT_PUBLIC_USE_MOCK === undefined
    ? process.env.NODE_ENV !== "production"
    : parsed.data.NEXT_PUBLIC_USE_MOCK === "true";

export const env = {
  apiUrl: parsed.data.NEXT_PUBLIC_API_URL.replace(/\/$/, ""),
  useMock,
} as const;

export const USE_MOCK = env.useMock;
