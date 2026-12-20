import type { Metadata } from "next";
import { getPublicTripsOrNull, getSiteOrNull } from "@/features/site/data";
import { AfterTheTrip } from "@/features/site/home/AfterTheTrip";
import { ClosingCta } from "@/features/site/home/ClosingCta";
import { Destinations } from "@/features/site/home/Destinations";
import { FromTheRoad } from "@/features/site/home/FromTheRoad";
import { HomeHero } from "@/features/site/home/HomeHero";
import { HowItWorks } from "@/features/site/home/HowItWorks";
import { SchoolsProof } from "@/features/site/home/SchoolsProof";
import { TripFilms } from "@/features/site/home/TripFilms";
import { WhoWeAre } from "@/features/site/home/WhoWeAre";
import { FadeIn } from "@/components/motion/FadeIn";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/features/site/seo/metadata";
import { JsonLd } from "@/features/site/seo/JsonLd";
import { organizationJsonLd } from "@/features/site/seo/structured-data";

// Owner: Dev A. WEB-10..14, design 01-Home.jpg
export const metadata: Metadata = pageMetadata({
  title: "TripIt · School and student trips in Egypt",
  absoluteTitle: true,
  description: siteConfig.description,
  path: "/",
});

export default async function HomePage() {
  const [trips, site] = await Promise.all([getPublicTripsOrNull(), getSiteOrNull()]);

  // Sections fed by GET /site (WEB-12) hide themselves when the API has nothing for them.
  return (
    <div className="flex min-w-0 flex-col">
      <JsonLd data={organizationJsonLd(site)} />
      <HomeHero trips={trips} />
      {/* WEB-03: each section below the hero rises in once as it scrolls into view. */}
      <FadeIn>
        <WhoWeAre stats={site?.homeStats ?? []} />
      </FadeIn>
      <FadeIn>
        <Destinations destinations={site?.destinations ?? []} trips={trips} />
      </FadeIn>
      <FadeIn>
        <SchoolsProof schools={site?.partnerSchools ?? []} />
      </FadeIn>
      <FadeIn>
        <HowItWorks />
      </FadeIn>
      <FadeIn>
        <FromTheRoad photos={site?.gallery ?? []} instagramUrl={site?.social.instagram ?? null} />
      </FadeIn>
      <FadeIn>
        <TripFilms films={site?.films ?? []} instagramUrl={site?.social.instagram ?? null} />
      </FadeIn>
      <FadeIn>
        <AfterTheTrip />
      </FadeIn>
      <FadeIn>
        <ClosingCta whatsappUrl={site?.whatsappUrl ?? null} />
      </FadeIn>
    </div>
  );
}
