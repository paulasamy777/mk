/**
 * Site-wide navigation and copy that is not served by GET /site.
 * Shared file: change it in a "shared/..." PR reviewed by the other developer.
 */

export interface NavLink {
  label: string;
  href: string;
}

/**
 * OP (Open point): the "For schools" destination is not decided yet.
 * Keep it as a seam pointing at the home schools section. Do not build a page.
 */
export const FOR_SCHOOLS_HREF = "/#schools";

export const siteConfig = {
  name: "TripIt",
  /** Production origin (SRS 1.2). Used for metadata, robots and sitemap only, never shown as text. */
  url: "https://tripit.ticket-tribe.com",
  tagline: "You name it, we trip it.",
  description:
    "School and student trips in Egypt. Find a trip, book a seat, sign the permission slip and pay in full or in installments.",
  copyright: "Tripit · Part of MK Agency",
  primaryCta: { label: "Request a trip", href: "/plan-a-trip" } satisfies NavLink,
  headerNav: [
    { label: "Trips", href: "/trips" },
    { label: "Destinations", href: "/trips#destinations" },
    { label: "For schools", href: FOR_SCHOOLS_HREF },
    { label: "Films", href: "/#films" },
  ] satisfies NavLink[],
  myTrips: { label: "My trips", href: "/my" } satisfies NavLink,
  footer: {
    explore: [
      { label: "Trips", href: "/trips" },
      { label: "Destinations", href: "/trips#destinations" },
      { label: "For schools", href: FOR_SCHOOLS_HREF },
      { label: "Films", href: "/#films" },
    ] satisfies NavLink[],
    follow: [
      { label: "Instagram @tripit.eg", href: "https://www.instagram.com/tripit.eg" },
      { label: "TikTok @tripit.eg", href: "https://www.tiktok.com/@tripit.eg" },
      // Real number comes from GET /site (whatsappUrl). Placeholder until wired.
      { label: "WhatsApp", href: "/contact" },
    ] satisfies NavLink[],
    start: [
      { label: "Request a trip", href: "/plan-a-trip" },
      { label: "Talk to a planner", href: "/contact" },
    ] satisfies NavLink[],
    // Legal pages are not in the SRS route list yet; links are placeholders.
    legal: [
      { label: "Terms", href: "#" },
      { label: "Privacy", href: "#" },
    ] satisfies NavLink[],
  },
} as const;
