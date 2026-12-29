/**
 * Plan a Trip duplicate-submit protection (decision: Idempotency-Key on POST /plan-requests).
 *
 * One key per *content* of a request: sending the same answers again (double tap, Enter while
 * pending, retry after a network error whose response was lost) reuses the key, so the API
 * creates one request. Editing any answer after a failure makes a new key, because it is a
 * different request.
 */

export function newIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function")
    return crypto.randomUUID();
  // crypto.randomUUID needs a secure context; build a v4 UUID by hand on plain-http previews.
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(
    "",
  );
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export interface KeyedPayload {
  key: string;
  fingerprint: string;
}

/** Returns the previous key when the payload is unchanged, otherwise a fresh one. */
export function keyForPayload(
  previous: KeyedPayload | null,
  payload: unknown,
): KeyedPayload {
  const fingerprint = JSON.stringify(payload);
  if (previous && previous.fingerprint === fingerprint) return previous;
  return { key: newIdempotencyKey(), fingerprint };
}
