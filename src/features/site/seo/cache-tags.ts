/**
 * Cache tags for the public pages (SRS WEB-05). The API names these tags in its
 * signed revalidate call, so the spelling here is part of the API contract.
 */
export const CACHE_TAGS = {
  /** GET /site: home sections, contact details, FAQ. */
  site: "site",
  /** GET /trips and every trip page. */
  trips: "trips",
} as const;

/** Tag for one trip page, e.g. `trip:sokhna-sea-days`. */
export function tripTag(slug: string): string {
  return `trip:${slug}`;
}

/** Only these tags are accepted from the revalidate call. Slugs are lowercase words and dashes. */
export const CACHE_TAG_PATTERN = /^(site|trips|trip:[a-z0-9]+(?:-[a-z0-9]+)*)$/;
