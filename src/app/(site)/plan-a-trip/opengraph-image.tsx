import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from "@/features/site/seo/og";

// Owner: Dev A. WEB-04 Open Graph image for this page.
export const alt = "Plan a school trip with TripIt";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOgCard({
    eyebrow: "Plan a trip",
    title: "Plan a school trip",
    subtitle: "Five short questions and a live price estimate.",
  });
}
