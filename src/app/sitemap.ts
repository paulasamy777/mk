import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

const BASE_URL = siteConfig.url;

// Owner: Dev A. Add /trips/[slug] entries from api.trips.list() when the catalog is built (WEB-04).
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/trips", "/plan-a-trip", "/contact", "/faq"].map((path) => ({
    url: `${BASE_URL}${path}`,
    changeFrequency: "weekly",
  }));
}
