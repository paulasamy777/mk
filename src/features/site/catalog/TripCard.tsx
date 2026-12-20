import { ArrowRight, CalendarDays, Clock, Lock, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { FEES_INCLUDED_LABEL, formatEgpFromPiastres } from "@/lib/format";
import type { TripSummary } from "@/types";
import { TripStateBadge } from "@/features/site/trip/TripStateBadge";
import { canBook } from "@/features/site/trip/states";
import {
  formatCardDates,
  formatSignupsClose,
  formatTripLength,
  seatsLeftLabel,
  tripType,
  tripTypeLabel,
  isRemoteImage,
} from "./catalog";

interface TripCardProps {
  trip: TripSummary;
  /** Unlocked school code, carried to the trip page so school-only trips stay visible (WEB-25). */
  schoolCode?: string | null;
  /** Set on the first visible cards so the browser loads their photo early. */
  priority?: boolean;
  className?: string;
}

/**
 * Catalog trip card. Every card is the same height (WEB-21): the card fills its grid cell
 * (the grid uses auto-rows-fr), the title is clamped to two lines and the price row sits at the bottom.
 */
export function TripCard({ trip, schoolCode, priority, className }: TripCardProps) {
  const typeLabel = tripTypeLabel(tripType(trip));
  const bookable = canBook(trip);
  // Closed and sold-out trips keep their card but say so (WEB-36); seats left only on bookable trips.
  const seatsLabel = bookable ? seatsLeftLabel(trip.seats) : null;
  const href = schoolCode
    ? `/trips/${trip.slug}?school=${encodeURIComponent(schoolCode)}`
    : `/trips/${trip.slug}`;
  const unit = trip.priceUnit === "per_student" ? "per student" : "per person";

  return (
    <article className={cn("group relative flex h-full min-w-0 flex-col", className)}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-surface-2">
        {trip.coverImage.src ? (
          <Image
            src={trip.coverImage.src}
            alt={trip.coverImage.alt}
            fill
            unoptimized={isRemoteImage(trip.coverImage.src)}
            priority={priority}
            sizes="(min-width: 1024px) 420px, (min-width: 640px) 50vw, 100vw"
            className={cn(
              "object-cover transition-transform duration-500 ease-out-soft group-hover:scale-[1.03]",
              !bookable && "opacity-60 grayscale-[40%]",
            )}
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted" role="img" aria-label={trip.coverImage.alt}>
            <MapPin aria-hidden="true" className="size-8" />
          </div>
        )}
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2 sm:inset-x-4 sm:top-4">
          {typeLabel ? (
            <span className="rounded-full border border-text/10 bg-ink/70 px-3 py-1 text-sm font-semibold text-text backdrop-blur-sm">
              {typeLabel}
            </span>
          ) : (
            <span />
          )}
          {!bookable ? (
            <span className="rounded-full bg-ink/85 backdrop-blur-sm">
              <TripStateBadge trip={trip} />
            </span>
          ) : trip.visibility === "school" ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-yellow px-3 py-1 text-sm font-semibold text-on-yellow">
              <Lock aria-hidden="true" className="size-3.5" />
              School trip
            </span>
          ) : seatsLabel ? (
            <span className="rounded-full bg-yellow px-3 py-1 text-sm font-semibold text-on-yellow">{seatsLabel}</span>
          ) : null}
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col pt-4">
        <p className="flex min-w-0 items-center gap-1.5 text-sm text-muted">
          <MapPin aria-hidden="true" className="size-4 shrink-0" />
          <span className="truncate">
            {trip.destination.name} · {formatTripLength(trip)}
          </span>
        </p>

        {/* Titles clamp at two lines; the grid uses auto-rows-fr so every card is the same height (WEB-21). */}
        <h3 className="mt-2 line-clamp-2 text-2xl break-words sm:text-[1.75rem]">
          <Link
            href={href}
            className="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none"
          >
            {trip.name}
          </Link>
        </h3>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays aria-hidden="true" className="size-4 shrink-0" />
            <span className="text-text">{formatCardDates(trip.startDate, trip.endDate)}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock aria-hidden="true" className="size-4 shrink-0" />
            {formatSignupsClose(trip.bookingDeadline)}
          </span>
        </div>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
            <div className="min-w-0">
              <p className="flex flex-wrap items-baseline gap-x-1.5">
                <span className="font-display text-2xl font-bold sm:text-[1.75rem]">
                  {formatEgpFromPiastres(trip.price)}
                </span>
                <span className="text-sm text-muted">{unit}</span>
              </p>
              <p className="mt-0.5 text-sm text-muted">{FEES_INCLUDED_LABEL}</p>
            </div>
            <span
              aria-hidden="true"
              className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-yellow text-on-yellow transition-colors group-hover:bg-yellow-hover"
            >
              <ArrowRight className="size-5" />
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

export function TripCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("flex h-full min-w-0 flex-col", className)}>
      <Skeleton className="aspect-[4/3] w-full rounded-card" />
      <Skeleton className="mt-4 h-4 w-1/3" />
      <Skeleton className="mt-3 h-8 w-3/4" />
      <Skeleton className="mt-3 h-4 w-2/3" />
      <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-4">
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-7 w-1/2" />
          <Skeleton className="h-4 w-1/4" />
        </div>
        <Skeleton className="size-12 rounded-full" />
      </div>
    </div>
  );
}
