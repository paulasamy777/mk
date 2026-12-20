import type { Metadata } from "next";
import { getSiteOrNull, getTrip, isSchoolCodeFor } from "@/features/site/data";
import { schoolCodeParam } from "@/features/site/trip/school-gate";
import { BookingBar, BookingBox } from "@/features/site/trip/BookingBox";
import { SchoolTripGate } from "@/features/site/trip/SchoolTripGate";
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
import { FadeIn } from "@/components/motion/FadeIn";
import { JsonLd } from "@/features/site/seo/JsonLd";
import { pageMetadata } from "@/features/site/seo/metadata";
import { tripJsonLd } from "@/features/site/seo/structured-data";

// Owner: Dev A. WEB-30..37, design 03-Trip-Page.jpg
interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const trip = await getTrip(slug);
  if (trip.visibility === "school") {
    // School-only trips never put their name or price in titles, link previews or search (WEB-25, WEB-04).
    return pageMetadata({
      title: "School trip",
      description: "A trip for one school. Use your school code to see it and book.",
      path: `/trips/${trip.slug}`,
      noindex: true,
    });
  }
  return pageMetadata({
    title: trip.name,
    description: trip.summary,
    path: `/trips/${trip.slug}`,
  });
}

export default async function TripPage({ params, searchParams }: Props) {
  const [{ slug }, { school }] = await Promise.all([params, searchParams]);
  const [trip, site] = await Promise.all([getTrip(slug), getSiteOrNull()]);

  if (trip.visibility === "school") {
    const code = schoolCodeParam(school);
    const unlocked = code !== null && (await isSchoolCodeFor(code, trip.school?.id));
    if (!unlocked) return <SchoolTripGate key={code ?? ""} rejectedCode={code} />;
  }

  return (
    <div className="flex min-w-0 flex-col">
      {trip.visibility === "public" && <JsonLd data={tripJsonLd(trip)} />}
      <TripHero trip={trip} />
      <TripSectionNav />

      <div className="container-page grid min-w-0 grid-cols-1 gap-10 py-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14 xl:grid-cols-[minmax(0,1fr)_25rem]">
        <div className="flex min-w-0 flex-col gap-12 sm:gap-16">
          <OverviewSection trip={trip} />
          {/* WEB-03: sections after the overview rise in as they scroll into view. */}
          <FadeIn>
            <HowToBookSection trip={trip} />
          </FadeIn>
          <FadeIn>
            <ItinerarySection trip={trip} />
          </FadeIn>
          <FadeIn>
            <TransportSection trip={trip} />
          </FadeIn>
          <FadeIn>
            <PaymentSection trip={trip} />
          </FadeIn>
          <FadeIn>
            <CancellationSection trip={trip} />
          </FadeIn>
          <FadeIn>
            <ImportantInfoSection trip={trip} />
          </FadeIn>
          <FadeIn>
            <IncludedSection trip={trip} />
          </FadeIn>
          <FadeIn>
            <UpdatesSection trip={trip} />
          </FadeIn>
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
