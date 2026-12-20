import type { PaySettle } from "@/types";

/**
 * PAY-09: one Idempotency-Key per payment attempt. The key lives in localStorage, so a double click, a retry
 * after a network error, a refresh or a second tab on the same booking all send the same key and the API
 * creates one checkout. It is forgotten once the family is back from Paymob (so "Try again" starts a new
 * attempt) or after 30 minutes.
 */
const PREFIX = "tripit-pay-key:";
const MAX_AGE_MS = 30 * 60 * 1000;

interface StoredKey {
  key: string;
  at: number;
}

function newKey(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function read(name: string): StoredKey | null {
  try {
    const raw = localStorage.getItem(name);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredKey>;
    return typeof parsed.key === "string" && typeof parsed.at === "number" ? { key: parsed.key, at: parsed.at } : null;
  } catch {
    return null;
  }
}

export function attemptKey(bookingId: string, settle: PaySettle): string {
  const name = `${PREFIX}${bookingId}:${settle}`;
  const existing = read(name);
  if (existing && Date.now() - existing.at < MAX_AGE_MS) return existing.key;
  const key = newKey();
  try {
    localStorage.setItem(name, JSON.stringify({ key, at: Date.now() } satisfies StoredKey));
  } catch {
    // Storage unavailable: the key still covers this tab's double clicks.
  }
  return key;
}

/** Called on the payment return page: the attempt is over, whatever its result. */
export function forgetAttemptKeys(): void {
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const name = localStorage.key(i);
      if (name?.startsWith(PREFIX)) localStorage.removeItem(name);
    }
  } catch {
    // Storage unavailable: nothing to forget.
  }
}
