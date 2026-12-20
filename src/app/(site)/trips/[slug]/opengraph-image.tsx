import { getTrip } from "@/features/site/data";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from "@/features/site/seo/og";
import { priceUnitLabel, tripLengthLong } from "@/features/site/trip/trip";
import { formatDateRange, formatEgpFromPiastres } from "@/lib/format";

// Owner: Dev A. WEB-04 Open Graph image for one trip: photo, name, dates, face price.
export const alt = "Trip details from TripIt";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const trip = await getTrip(slug);
  return renderOgCard({
    eyebrow: `${trip.destination.name} · ${tripLengthLong(trip)}`,
    title: trip.name,
    subtitle: formatDateRange(trip.startDate, trip.endDate),
    // Face price only, with "Fees included" next to it (PAY-01). Never a card fee.
    badge: `${formatEgpFromPiastres(trip.price)} ${priceUnitLabel(trip.priceUnit)}`,
    badgeNote: "Fees included",
    image: trip.coverImage.src,
  });
}
