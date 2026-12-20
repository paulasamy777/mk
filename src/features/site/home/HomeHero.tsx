import { ArrowRight, Play } from "lucide-react";
import { FadeIn } from "@/components/motion/FadeIn";
import { ButtonLink } from "@/components/ui/Button";
import type { TripSummary } from "@/types";
import { HeroBackdrop } from "./HeroBackdrop";
import { LeavingSoon } from "./LeavingSoon";

/** Hero photo. A real TripIt photo from the approved home (UX-06). */
const HERO_IMAGE = { src: "/images/trips/sokhna-watersports.jpg", alt: "Two students on a jet ski at Ain Sokhna" };

/**
 * WEB-10 hero of 01-Home.jpg: headline, "Request a trip" and "Watch the film",
 * and the "Leaving soon" strip of trips open for booking.
 */
export function HomeHero({ trips }: { trips: TripSummary[] | null }) {
  return (
    <section aria-labelledby="home-hero-title" className="relative isolate overflow-hidden">
      <HeroBackdrop src={HERO_IMAGE.src} alt={HERO_IMAGE.alt} />
      {/* Keeps the headline readable and fades into the page at the bottom. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-ink/50 via-ink/40 to-ink" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/70 to-transparent" />

      <div className="container-page flex min-h-[38rem] flex-col justify-end gap-10 pt-28 pb-12 sm:min-h-[44rem] sm:pb-16 lg:min-h-[52rem]">
        {/* No entrance animation here: the headline is the first thing painted (LCP). */}
        <div className="max-w-5xl">
          <h1 id="home-hero-title" className="text-6xl sm:text-8xl lg:text-9xl">
            Your senior trip, made legendary.
          </h1>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <ButtonLink
              href="/plan-a-trip"
              size="lg"
              iconRight={<ArrowRight aria-hidden="true" className="size-4" />}
            >
              Request a trip
            </ButtonLink>
            <a
              href="#films"
              className="inline-flex h-14 items-center gap-3 rounded-full border border-text/15 bg-ink/70 ps-2 pe-6 font-semibold backdrop-blur-sm transition-colors hover:bg-ink"
            >
              <span className="inline-flex size-10 items-center justify-center rounded-full bg-text text-ink">
                <Play aria-hidden="true" className="size-4 fill-current" />
              </span>
              Watch the film
            </a>
          </div>
        </div>

        {trips && trips.length > 0 ? (
          <FadeIn delay={0.15}>
            <LeavingSoon trips={trips} />
          </FadeIn>
        ) : null}
      </div>
    </section>
  );
}
