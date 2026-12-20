import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Signature check for the API's revalidate call (WEB-05). Pure functions, so the route stays
 * small and the security rules are unit tested (see revalidate-signature.test.ts).
 *
 * Signed payload: `<unix seconds>.<raw body>`, HMAC-SHA256 with REVALIDATE_SECRET,
 * sent as `X-TripIt-Signature: sha256=<hex>`. The timestamp must be within 5 minutes
 * (either way, to allow small clock drift), so a captured call cannot be replayed later.
 */

export const REPLAY_WINDOW_SECONDS = 5 * 60;

export function signRevalidatePayload(secret: string, timestamp: string, rawBody: string): string {
  return `sha256=${createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex")}`;
}

export function isFreshTimestamp(timestamp: string, nowMs: number = Date.now()): boolean {
  if (!/^\d{1,12}$/.test(timestamp)) return false;
  return Math.abs(nowMs / 1000 - Number(timestamp)) <= REPLAY_WINDOW_SECONDS;
}

export function verifyRevalidateSignature(
  secret: string,
  timestamp: string,
  rawBody: string,
  header: string,
  nowMs: number = Date.now(),
): boolean {
  if (!isFreshTimestamp(timestamp, nowMs)) return false;
  const expected = Buffer.from(signRevalidatePayload(secret, timestamp, rawBody));
  const received = Buffer.from(header);
  // timingSafeEqual needs equal lengths; the length of a hex digest is public, so checking it first leaks nothing.
  return expected.length === received.length && timingSafeEqual(expected, received);
}
