import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { getPublicTripsOrNull } from "@/features/site/data";
import { safeAbsoluteUrl } from "@/features/site/seo/metadata";

const BASE_URL = siteConfig.url;

/** Public marketing pages. Private routes (sign-in, book, booking, pay, my, sign) are never listed (WEB-04). */
const STATIC_PAGES: { path: string; priority: number }[] = [
  { path: "", priority: 1 },
  { path: "/trips", priority: 0.9 },
  { path: "/plan-a-trip", priority: 0.7 },
  { path: "/contact", priority: 0.5 },
  { path: "/faq", priority: 0.5 },
];

function imageEntry(src: string | null): { images?: string[] } {
  const image = safeAbsoluteUrl(src);
  return image ? { images: [image] } : {};
}

// Owner: Dev A. WEB-04: static pages plus one entry per public trip.
// School-only trips are left out on purpose: they are reachable by link or code only.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const trips = (await getPublicTripsOrNull()) ?? [];

  return [
    ...STATIC_PAGES.map(({ path, priority }) => ({
      url: `${BASE_URL}${path}`,
      changeFrequency: "weekly" as const,
      priority,
    })),
    ...trips
      .filter((trip) => trip.visibility === "public")
      .map((trip) => ({
        url: `${BASE_URL}/trips/${trip.slug}`,
        changeFrequency: "daily" as const,
        priority: 0.8,
        ...imageEntry(trip.coverImage.src),
      })),
  ];
}
