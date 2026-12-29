import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

// WEB-04: private routes are never indexed (also set per page via the (family) layout).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/sign-in",
        "/sign-up",
        "/forgot-password",
        "/book/",
        "/booking/",
        "/pay/",
        "/my",
        "/account",
        "/sign/",
        "/quotes/",
        "/plan-a-trip/sent",
        "/api/",
      ],
    },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
