import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from "@/features/site/seo/og";

// Owner: Dev A. WEB-04 Open Graph image for this page.
export const alt = "TripIt trips across Egypt";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOgCard({
    eyebrow: "Trips",
    title: "Trips across Egypt",
    subtitle: "Day trips, sea weekends and desert nights for schools and families.",
  });
}
