import { unstable_cache } from "next/cache";
import { notFound } from "next/navigation";
import { cache } from "react";
import { api, isApiError } from "@/lib/api";
import type { SiteContent, Trip, TripSummary } from "@/types";
import { CACHE_TAGS, tripTag } from "./seo/cache-tags";

/**
 * Server-side loaders for Dev A's public pages.
 *
 * Two layers of caching:
 * - `unstable_cache` keeps API responses between requests, tagged so the API's signed
 *   revalidate call (WEB-05, `/api/revalidate`) can refresh exactly what changed.
 *   The `revalidate` seconds are only a safety net in case a call never arrives.
 * - React `cache` dedupes calls inside one request, so a page and its generateMetadata
 *   (and its Open Graph image) share one lookup.
 */

/** Seat counts and booking states move often, so trips have a short safety net. */
const TRIPS_REVALIDATE_SECONDS = 60;
const SITE_REVALIDATE_SECONDS = 300;

const fetchTrip = (slug: string) =>
  unstable_cache(() => api.trips.get(slug), ["trip", slug], {
    // Tagged with "trips" too, so one "trips" call refreshes every trip page.
    tags: [CACHE_TAGS.trips, tripTag(slug)],
    revalidate: TRIPS_REVALIDATE_SECONDS,
  })();

const fetchSite = unstable_cache(() => api.site.get(), ["site"], {
  tags: [CACHE_TAGS.site],
  revalidate: SITE_REVALIDATE_SECONDS,
});

const fetchPublicTrips = unstable_cache(() => api.trips.list(), ["trips", "public"], {
  tags: [CACHE_TAGS.trips],
  revalidate: TRIPS_REVALIDATE_SECONDS,
});

/**
 * GET /trips/:slug. A 404 from the API shows the trip page's friendly not-found state.
 * Errors are never cached by `unstable_cache`, so a trip published later shows up at once.
 */
export const getTrip = cache(async (slug: string): Promise<Trip> => {
  try {
    return await fetchTrip(slug);
  } catch (error) {
    if (isApiError(error) && error.status === 404) notFound();
    throw error;
  }
});

/**
 * GET /site. Pages that only need small bits of it (the WhatsApp link) still render
 * when it fails, so this returns null instead of throwing.
 */
export const getSiteOrNull = cache(async (): Promise<SiteContent | null> => {
  try {
    return await fetchSite();
  } catch {
    return null;
  }
});

/** GET /trips (public list). Home sections hide themselves when it fails, so this returns null. */
export const getPublicTripsOrNull = cache(async (): Promise<TripSummary[] | null> => {
  try {
    return await fetchPublicTrips();
  } catch {
    return null;
  }
});

/**
 * School-only trip gate (WEB-25): does this school code (from a school link or the gate's
 * field) belong to the trip's school? POST /trips/resolve-code is the only source of truth.
 * A rejected code (4xx) is "no"; an API outage still throws, so the page shows its Error State
 * with Retry instead of wrongly telling a family their code is bad.
 */
export const isSchoolCodeFor = cache(async (code: string, schoolId: string | undefined): Promise<boolean> => {
  if (!schoolId) return false;
  try {
    const resolved = await api.trips.resolveCode(code);
    return resolved.schoolId === schoolId;
  } catch (error) {
    // 429 (too many tries) is not a verdict on the code: let the Error State offer Retry.
    if (isApiError(error) && error.status >= 400 && error.status < 500 && error.status !== 429) return false;
    throw error;
  }
});
