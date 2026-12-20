import { ArrowRight, MapPin } from "lucide-react";
import Image from "next/image";
import { formatEgpFromPiastres } from "@/lib/format";
import { isRemoteImage, type DestinationGroup } from "./catalog";

interface DestinationTilesProps {
  groups: DestinationGroup[];
  onPick: (destinationId: string) => void;
}

/** WEB-24 "By destination". A tile filters the list to that destination. */
export function DestinationTiles({ groups, onPick }: DestinationTilesProps) {
  if (groups.length === 0) return null;
  return (
    <section id="destinations" aria-labelledby="destinations-title" className="scroll-mt-24">
      <h2 id="destinations-title" className="text-4xl sm:text-5xl">
        By destination
      </h2>
      <ul className="mt-6 grid grid-cols-1 gap-4 xs:grid-cols-2 sm:gap-6 lg:grid-cols-4">
        {groups.map(({ destination, count, fromPrice }) => (
          <li key={destination.id} className="min-w-0">
            <button
              type="button"
              onClick={() => onPick(destination.id)}
              className="group relative block aspect-[3/4] w-full overflow-hidden rounded-card bg-surface-2 text-start"
            >
              {destination.image.src ? (
                <Image
                  src={destination.image.src}
                  alt={destination.image.alt}
                  fill
                  unoptimized={isRemoteImage(destination.image.src)}
                  sizes="(min-width: 1024px) 320px, (min-width: 368px) 50vw, 100vw"
                  className="object-cover transition-transform duration-500 ease-out-soft group-hover:scale-[1.03]"
                />
              ) : (
                <span className="flex size-full items-center justify-center text-muted">
                  <MapPin aria-hidden="true" className="size-8" />
                </span>
              )}
              <span className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/30 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 flex flex-col gap-3 p-5 sm:p-6">
                <span className="font-display text-3xl font-bold break-words sm:text-4xl">{destination.name}</span>
                <span className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-semibold">from {formatEgpFromPiastres(fromPrice)}</span>
                  <span className="inline-flex items-center gap-1 text-text/80">
                    {count === 1 ? "1 trip" : `${count} trips`}
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </span>
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
