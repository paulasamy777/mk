import type { PaySettle } from "@/types";

/**
 * PAY-09: one Idempotency-Key per payment attempt. The key is kept for the attempt (so a double click,
 * a retry after a network error or a refresh sends the same key) and forgotten once the family is back
 * from Paymob, so "Try again" starts a new attempt.
 */
const PREFIX = "tripit-pay-key:";

function newKey(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function attemptKey(bookingId: string, settle: PaySettle): string {
  const name = `${PREFIX}${bookingId}:${settle}`;
  try {
    const existing = sessionStorage.getItem(name);
    if (existing) return existing;
    const key = newKey();
    sessionStorage.setItem(name, key);
    return key;
  } catch {
    return newKey();
  }
}

/** Called on the payment return page: the attempt is over, whatever its result. */
export function forgetAttemptKeys(): void {
  try {
    for (let i = sessionStorage.length - 1; i >= 0; i--) {
      const name = sessionStorage.key(i);
      if (name?.startsWith(PREFIX)) sessionStorage.removeItem(name);
    }
  } catch {
    // Storage unavailable: nothing to forget.
  }
}
