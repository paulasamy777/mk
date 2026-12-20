import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from "@/features/site/seo/og";

// Owner: Dev A. WEB-04 Open Graph image for this page.
export const alt = "TripIt: school and student trips in Egypt";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOgCard({
    eyebrow: "School and student trips",
    title: "You name it, we trip it.",
    subtitle: "Find a trip, book a seat, pay in full or in installments.",
  });
}
