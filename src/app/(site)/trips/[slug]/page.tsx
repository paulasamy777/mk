import type { Metadata } from "next";
import { getSiteOrNull, getTrip } from "@/features/site/data";
import { BookingBar, BookingBox } from "@/features/site/trip/BookingBox";
import { TripHero } from "@/features/site/trip/TripHero";
import { TripSectionNav } from "@/features/site/trip/TripSectionNav";
import {
  CancellationSection,
  HowToBookSection,
  ImportantInfoSection,
  IncludedSection,
  ItinerarySection,
  OverviewSection,
  PaymentSection,
  TransportSection,
  UpdatesSection,
} from "@/features/site/trip/TripSections";
import { JsonLd } from "@/features/site/seo/JsonLd";
import { pageMetadata } from "@/features/site/seo/metadata";
import { tripJsonLd } from "@/features/site/seo/structured-data";

// Owner: Dev A. WEB-30..37, design 03-Trip-Page.jpg
interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const trip = await getTrip(slug);
  return pageMetadata({
    title: trip.name,
    description: trip.summary,
    path: `/trips/${trip.slug}`,
    // School-only trips are reachable by link or code but kept out of search (WEB-04).
    noindex: trip.visibility !== "public",
  });
}

export default async function TripPage({ params }: Props) {
  const { slug } = await params;
  const [trip, site] = await Promise.all([getTrip(slug), getSiteOrNull()]);

  return (
    <div className="flex min-w-0 flex-col">
      {trip.visibility === "public" && <JsonLd data={tripJsonLd(trip)} />}
      <TripHero trip={trip} />
      <TripSectionNav />

      <div className="container-page grid min-w-0 grid-cols-1 gap-10 py-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14 xl:grid-cols-[minmax(0,1fr)_25rem]">
        <div className="flex min-w-0 flex-col gap-12 sm:gap-16">
          <OverviewSection trip={trip} />
          <HowToBookSection trip={trip} />
          <ItinerarySection trip={trip} />
          <TransportSection trip={trip} />
          <PaymentSection trip={trip} />
          <CancellationSection trip={trip} />
          <ImportantInfoSection trip={trip} />
          <IncludedSection trip={trip} />
          <UpdatesSection trip={trip} />
        </div>

        <div className="hidden lg:block">
          <div className="sticky top-40">
            <BookingBox trip={trip} whatsappUrl={site?.whatsappUrl ?? null} />
          </div>
        </div>
      </div>

      <BookingBar trip={trip} />
    </div>
  );
}
