import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { isRemoteImage } from "@/features/site/catalog/catalog";
import { priceUnitLabel } from "@/features/site/trip/trip";
import { FEES_INCLUDED_LABEL, formatEgpFromPiastres } from "@/lib/format";
import type { TripSummary } from "@/types";
import { leavingSoon, shortDates } from "./home";

/**
 * "Leaving soon" strip (WEB-10). Cards show only real data: name, dates, image and the face
 * price per student or per person (WEB-14). Never "seats left" on home cards (WEB-13).
 */
export function LeavingSoon({ trips }: { trips: TripSummary[] }) {
  const list = leavingSoon(trips);
  if (list.length === 0) return null;

  return (
    <div className="min-w-0">
      <h2 className="font-sans text-sm font-semibold tracking-[0.2em] text-text/80 uppercase">Leaving soon</h2>
      <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {list.map((trip) => (
          <li key={trip.id} className="min-w-0">
            <Link
              href={`/trips/${trip.slug}`}
              className="group flex h-full min-w-0 items-center gap-4 rounded-card border border-text/10 bg-ink/75 p-3 backdrop-blur-md transition-colors hover:border-text/30"
            >
              <span className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-surface-2">
                {trip.coverImage.src ? (
                  <Image
                    src={trip.coverImage.src}
                    alt=""
                    fill
                    sizes="80px"
                    unoptimized={isRemoteImage(trip.coverImage.src)}
                    className="object-cover transition-transform duration-500 ease-out-soft group-hover:scale-105"
                  />
                ) : (
                  <MapPin aria-hidden="true" className="absolute inset-0 m-auto size-6 text-muted" />
                )}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-semibold">{trip.name}</span>
                <span className="mt-0.5 block text-sm text-muted">{shortDates(trip.startDate, trip.endDate)}</span>
                <span className="mt-1 block">
                  <span className="font-semibold">{formatEgpFromPiastres(trip.price)}</span>{" "}
                  <span className="text-sm text-muted">{priceUnitLabel(trip.priceUnit)}</span>
                </span>
                <span className="block text-xs text-muted">{FEES_INCLUDED_LABEL}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
