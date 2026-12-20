import { notFound } from "next/navigation";
import { cache } from "react";
import { api, isApiError } from "@/lib/api";
import type { SiteContent, Trip, TripSummary } from "@/types";

/**
 * Server-side loaders for Dev A's public pages. Each one is wrapped in React `cache`
 * so a page and its generateMetadata share one API call per request.
 */

/** GET /trips/:slug. A 404 from the API shows the trip page's friendly not-found state. */
export const getTrip = cache(async (slug: string): Promise<Trip> => {
  try {
    return await api.trips.get(slug);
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
    return await api.site.get();
  } catch {
    return null;
  }
});

/** GET /trips (public list). Home sections hide themselves when it fails, so this returns null. */
export const getPublicTripsOrNull = cache(async (): Promise<TripSummary[] | null> => {
  try {
    return await api.trips.list();
  } catch {
    return null;
  }
});
