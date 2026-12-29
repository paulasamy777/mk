import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { groupByDestination, isRemoteImage } from "@/features/site/catalog/catalog";
import { cn } from "@/lib/cn";
import { formatEgpFromPiastres } from "@/lib/format";
import type { Destination, TripSummary } from "@/types";
import { SectionHeading } from "./SectionHeading";

const NUMBERS = ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
const places = (count: number) => (count === 1 ? "One place" : `${NUMBERS[count - 1] ?? count} places`);

/**
 * "Four places. One standard." (WEB-10). Destinations come from GET /site; the "From" price is the
 * cheapest bookable face price from GET /trips. Tiles 2 and 4 sit lower on desktop, as in the design.
 */
export function Destinations({ destinations, trips }: { destinations: Destination[]; trips: TripSummary[] | null }) {
  if (destinations.length === 0) return null;
  const fromPrices = new Map(groupByDestination(trips ?? []).map((g) => [g.destination.id, g.fromPrice]));
  // When GET /trips failed we don't know the dates, so say nothing rather than "New dates soon".
  const tripsKnown = trips !== null;

  return (
    <section id="destinations" aria-labelledby="destinations-title" className="scroll-mt-24 bg-surface-1 py-16 sm:py-24">
      <div className="container-page">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading id="destinations-title" eyebrow="Destinations">
            {places(destinations.length)}. One standard.
          </SectionHeading>
          <p className="max-w-sm text-lg text-muted">
            Each spot is one we have run, with a camp, resort or boat we trust.
          </p>
        </div>

        <ul className="mt-10 grid grid-cols-2 gap-3 sm:mt-14 sm:gap-5 lg:grid-cols-4 lg:pb-14">
          {destinations.map((destination, index) => {
            const from = fromPrices.get(destination.id);
            return (
              <li key={destination.id} className={cn("min-w-0", index % 2 === 1 && "lg:translate-y-14")}>
                <Link
                  href={`/trips?destination=${encodeURIComponent(destination.id)}`}
                  className="group relative flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-card bg-surface-2 p-4 sm:aspect-[9/16] sm:p-6 lg:aspect-[8/15]"
                >
                  {destination.image.src ? (
                    <Image
                      src={destination.image.src}
                      alt={destination.image.alt}
                      fill
                      unoptimized={isRemoteImage(destination.image.src)}
                      sizes="(min-width: 1024px) 320px, 50vw"
                      className="object-cover transition-transform duration-700 ease-out-soft group-hover:scale-105"
                    />
                  ) : (
                    <MapPin aria-hidden="true" className="absolute inset-0 m-auto size-8 text-muted" />
                  )}
                  <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent" />
                  <span className="relative min-w-0">
                    <span className="block font-display text-xl font-bold break-words xs:text-2xl sm:text-4xl">{destination.name}</span>
                    {from !== undefined || tripsKnown ? (
                      <span className="mt-2 block text-sm font-semibold text-yellow sm:text-base">
                        {from !== undefined ? `From ${formatEgpFromPiastres(from)}` : "New dates soon"}
                      </span>
                    ) : null}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
