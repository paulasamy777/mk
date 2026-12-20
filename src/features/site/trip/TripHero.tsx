import { CalendarDays, Clock, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { isRemoteImage, formatCardDates } from "@/features/site/catalog/catalog";
import type { Trip } from "@/types";
import { TripStateBadge } from "./TripStateBadge";
import { tripLengthLong } from "./trip";

/** Full-bleed photo hero of 03-Trip-Page.jpg: breadcrumb, title, summary and fact chips. */
export function TripHero({ trip }: { trip: Trip }) {
  const chips = [
    { icon: CalendarDays, label: formatCardDates(trip.startDate, trip.endDate) },
    { icon: Clock, label: tripLengthLong(trip) },
    { icon: MapPin, label: trip.destination.name },
  ];

  return (
    <section className="relative isolate overflow-hidden bg-surface-1">
      {trip.coverImage.src ? (
        <Image
          src={trip.coverImage.src}
          alt={trip.coverImage.alt}
          fill
          priority
          unoptimized={isRemoteImage(trip.coverImage.src)}
          sizes="100vw"
          className="-z-10 object-cover"
        />
      ) : null}
      {/* Dark gradient keeps white text readable on any photo. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/70 to-ink/30" />

      <div className="container-page flex min-h-[26rem] flex-col justify-end pt-24 pb-10 sm:min-h-[34rem] sm:pb-14 lg:min-h-[38rem]">
        <nav aria-label="Breadcrumb" className="text-sm text-text/80">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/trips" className="hover:text-text">
                Trips
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="min-w-0 truncate">
              {trip.destination.name}
            </li>
          </ol>
        </nav>

        <TripStateBadge trip={trip} className="mt-4 self-start" />
        <h1 className="mt-3 max-w-4xl text-5xl break-words sm:text-7xl lg:text-8xl">{trip.name}</h1>
        <p className="mt-4 max-w-2xl text-lg text-text/85 sm:text-xl">{trip.summary}</p>

        <ul className="mt-6 flex flex-wrap gap-2">
          {chips.map(({ icon: Icon, label }) => (
            <li
              key={label}
              className="inline-flex items-center gap-2 rounded-full border border-text/15 bg-ink/60 px-3.5 py-2 text-sm backdrop-blur-sm"
            >
              <Icon aria-hidden="true" className="size-4 shrink-0" />
              {label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
