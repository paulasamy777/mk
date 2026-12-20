/**
 * WEB-44 helpers: where to send the family after sign-in.
 * Only same-site paths are accepted, so `?next=` can never redirect off TripIt.
 */
export const DEFAULT_AFTER_SIGN_IN = "/my";

export function safeNext(value: string | string[] | null | undefined): string | null {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return null;
  // Must be a path on this site: starts with one slash, not "//" or "/\" (protocol-relative).
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) return null;
  // Never bounce back into the auth pages themselves.
  if (/^\/(sign-in|sign-up|forgot-password)(\/|\?|$)/.test(raw)) return null;
  return raw;
}

/** Link to an auth page that keeps the return path. */
export function withNext(path: "/sign-in" | "/sign-up" | "/forgot-password", next: string | null): string {
  return next ? `${path}?next=${encodeURIComponent(next)}` : path;
}
