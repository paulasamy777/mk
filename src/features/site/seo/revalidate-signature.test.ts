import { describe, expect, it } from "vitest";
import { CACHE_TAG_PATTERN, tripTag } from "./cache-tags";
import { REPLAY_WINDOW_SECONDS, signRevalidatePayload, verifyRevalidateSignature } from "./revalidate-signature";

const SECRET = "0123456789abcdef0123456789abcdef";
const BODY = JSON.stringify({ tags: ["trips", "trip:sokhna-sea-days"] });
const NOW = Date.UTC(2027, 0, 10, 12, 0, 0);
const ts = (offsetSeconds = 0) => String(Math.floor(NOW / 1000) + offsetSeconds);

describe("revalidate signature (WEB-05)", () => {
  it("accepts a correct signature inside the window", () => {
    const t = ts();
    expect(verifyRevalidateSignature(SECRET, t, BODY, signRevalidatePayload(SECRET, t, BODY), NOW)).toBe(true);
  });

  it("uses a 5-minute replay window", () => {
    expect(REPLAY_WINDOW_SECONDS).toBe(300);
    const edge = ts(-300);
    const late = ts(-301);
    expect(verifyRevalidateSignature(SECRET, edge, BODY, signRevalidatePayload(SECRET, edge, BODY), NOW)).toBe(true);
    expect(verifyRevalidateSignature(SECRET, late, BODY, signRevalidatePayload(SECRET, late, BODY), NOW)).toBe(false);
  });

  it("rejects a changed body, a wrong secret and a swapped timestamp", () => {
    const t = ts();
    const signature = signRevalidatePayload(SECRET, t, BODY);
    expect(verifyRevalidateSignature(SECRET, t, `${BODY} `, signature, NOW)).toBe(false);
    expect(verifyRevalidateSignature(`${SECRET}x`, t, BODY, signature, NOW)).toBe(false);
    expect(verifyRevalidateSignature(SECRET, ts(1), BODY, signature, NOW)).toBe(false);
  });

  it("rejects malformed headers without throwing", () => {
    expect(verifyRevalidateSignature(SECRET, "abc", BODY, "sha256=00", NOW)).toBe(false);
    expect(verifyRevalidateSignature(SECRET, ts(), BODY, "", NOW)).toBe(false);
  });
});

describe("cache tags", () => {
  it("accepts site, trips and trip:<slug> only", () => {
    for (const tag of ["site", "trips", tripTag("sokhna-sea-days")]) expect(CACHE_TAG_PATTERN.test(tag)).toBe(true);
    for (const tag of ["trip:", "trip:Bad Slug", "everything", "trips;site"]) expect(CACHE_TAG_PATTERN.test(tag)).toBe(false);
  });
});
