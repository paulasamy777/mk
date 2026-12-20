import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from "@/features/site/seo/og";

// Owner: Dev A. WEB-04 Open Graph image for this page.
export const alt = "Contact TripIt";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOgCard({
    eyebrow: "Contact",
    title: "Talk to a trip planner",
    subtitle: "WhatsApp, phone or email.",
  });
}
