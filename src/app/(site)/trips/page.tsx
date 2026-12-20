import type { Metadata } from "next";
import { TripsCatalog } from "@/features/site/catalog/TripsCatalog";
import { getPublicTripsOrNull } from "@/features/site/data";
import { pageMetadata } from "@/features/site/seo/metadata";

// Owner: Dev A. WEB-20..26, design 02-Trips-Catalog.jpg
export const metadata: Metadata = pageMetadata({
  title: "Trips",
  description: "School and senior trips across Egypt, from day trips to three days in the desert.",
  path: "/trips",
});

interface TripsPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function TripsPage({ searchParams }: TripsPageProps) {
  const [{ school, destination }, initialTrips] = await Promise.all([searchParams, getPublicTripsOrNull()]);
  const schoolCode = typeof school === "string" ? school : null;
  // Home destination tiles link here with ?destination=<id> so the list opens filtered.
  const initialDestination = typeof destination === "string" && /^[a-z0-9-]{1,64}$/.test(destination) ? destination : null;

  return (
    <div className="container-page flex min-w-0 flex-col gap-10 py-12 sm:gap-12 sm:py-16">
      <header className="max-w-2xl">
        <h1 className="text-6xl sm:text-8xl">Trips</h1>
        {/* WEB-23: no trip-count line here. */}
        <p className="mt-4 text-lg text-muted sm:text-xl">From day trips to three days in the desert.</p>
      </header>
      <TripsCatalog
        initialSchoolCode={schoolCode}
        initialDestination={initialDestination}
        initialTrips={initialTrips}
      />
    </div>
  );
}
