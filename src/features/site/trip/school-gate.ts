/**
 * `?school=` from the URL, normalised the same way as the catalog (trimmed, upper case), or null
 * when it is missing or not shaped like a code. Used by the school-only trip gate (WEB-25).
 */
export function schoolCodeParam(value: string | string[] | undefined): string | null {
  if (typeof value !== "string") return null;
  const code = value.trim().toUpperCase();
  return /^[A-Z0-9-]{1,40}$/.test(code) ? code : null;
}
