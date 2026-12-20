import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { FadeIn } from "@/components/motion/FadeIn";
import { ButtonLink } from "@/components/ui/Button";
import type { HomeStat } from "@/types";
import { SectionHeading } from "./SectionHeading";

/** "Who we are" with the stats row (WEB-10, WEB-12: stats come from GET /site). */
export function WhoWeAre({ stats }: { stats: HomeStat[] }) {
  return (
    <section aria-labelledby="who-we-are-title" className="container-page py-16 sm:py-24">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-16">
        <FadeIn className="min-w-0">
          <SectionHeading id="who-we-are-title" eyebrow="Who we are">
            Trips planned end to end. Remembered for years.
          </SectionHeading>
          <p className="mt-6 max-w-lg text-lg text-muted">
            Tripit is the trips side of MK Agency. We take senior classes to the sea and the desert, and we run
            everything in between: the schedule, the buses, the rooms and the payments.
          </p>
          <ButtonLink
            href="/plan-a-trip"
            size="lg"
            className="mt-8"
            iconRight={<ArrowRight aria-hidden="true" className="size-4" />}
          >
            Request a trip
          </ButtonLink>
        </FadeIn>
        <div className="relative aspect-[3/2] overflow-hidden rounded-card bg-surface-2">
          <Image
            src="/images/home/who.jpg"
            alt="A group of TripIt students laughing together"
            fill
            sizes="(min-width: 1024px) 750px, 100vw"
            className="object-cover"
          />
        </div>
      </div>

      {stats.length > 0 ? (
        <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-10 sm:mt-20 lg:grid-cols-4">
          {stats.map((stat) => (
            // dt comes first in the markup (valid <dl>); flex-col-reverse shows the number on top.
            <div key={stat.label} className="flex min-w-0 flex-col-reverse justify-end border-t border-line pt-6">
              <dt className="mt-3 font-semibold">{stat.label}</dt>
              <dd className="font-display text-5xl font-bold text-yellow sm:text-7xl">{stat.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </section>
  );
}
