import type { Metadata } from "next";
import { getPublicTripsOrNull } from "@/features/site/data";
import { HomeHero } from "@/features/site/home/HomeHero";
import { HowItWorks } from "@/features/site/home/HowItWorks";

// Owner: Dev A. WEB-10..14, design 01-Home.jpg
export const metadata: Metadata = { title: { absolute: "TripIt · School and student trips in Egypt" } };

export default async function HomePage() {
  const trips = await getPublicTripsOrNull();

  return (
    <div className="flex min-w-0 flex-col">
      <HomeHero trips={trips} />
      <HowItWorks />
    </div>
  );
}
