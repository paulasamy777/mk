import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

interface PageMetadataInput {
  /** Short title. The root layout's template turns it into "Title · TripIt". */
  title: string;
  description: string;
  /** Path of the page, used for the canonical URL and og:url. */
  path: string;
  /** Use the title as is, without the "· TripIt" suffix (home page). */
  absoluteTitle?: boolean;
  /** Keep the page out of search results (school-only trips, confirmations). */
  noindex?: boolean;
}

/**
 * Metadata for one public page (SRS WEB-04).
 *
 * Next merges metadata shallowly, so a page that sets `openGraph` replaces the root
 * layout's `openGraph` completely. This helper repeats the shared fields and leaves
 * `images` out on purpose: the `opengraph-image.tsx` file next to each page fills it in.
 * (Setting `images`, even to `[]`, would hide that file.) Twitter falls back to the
 * Open Graph image when it has none of its own.
 */
export function pageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
  noindex = false,
}: PageMetadataInput): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} · ${siteConfig.name}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      locale: "en_US",
      title: fullTitle,
      description,
      url: path,
    },
    twitter: { card: "summary_large_image", title: fullTitle, description },
    ...(noindex && { robots: { index: false, follow: false } }),
  };
}

/** Absolute URL on the production origin, for JSON-LD (which has no metadataBase). */
export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return new URL(path, siteConfig.url).toString();
}

/**
 * Like absoluteUrl, for values that come from the API (cover images): returns null instead of
 * throwing on a malformed URL, so one bad image can't break a trip page or the whole sitemap.
 */
export function safeAbsoluteUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value, siteConfig.url);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}
