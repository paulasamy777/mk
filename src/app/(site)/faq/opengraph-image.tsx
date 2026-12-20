import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from "@/features/site/seo/og";

// Owner: Dev A. WEB-04 Open Graph image for this page.
export const alt = "TripIt FAQ";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOgCard({
    eyebrow: "FAQ",
    title: "Questions, answered",
    subtitle: "For parents, schools and students.",
  });
}
