"use client";

import { useQuery } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { FadeIn, staggerDelay } from "@/components/motion/FadeIn";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { api, getErrorMessage, queryKeys } from "@/lib/api";
import type { TripSummary } from "@/types";
import {
  applyFilters,
  DEFAULT_FILTERS,
  groupByDestination,
  isFiltered,
  monthOptions,
  type CatalogFilters as Filters,
} from "./catalog";
import { CatalogFilters } from "./CatalogFilters";
import { ClosingSoonRail } from "./ClosingSoonRail";
import { DestinationTiles } from "./DestinationTiles";
import { PlanTripCta } from "./PlanTripCta";
import { SchoolCodeField } from "./SchoolCodeField";
import { TripCard, TripCardSkeleton } from "./TripCard";

interface TripsCatalogProps {
  /** `?school=CODE` from the URL, so a school link opens the catalog already unlocked (WEB-25). */
  initialSchoolCode: string | null;
  /** `?destination=<id>` from a home destination tile. */
  initialDestination?: string | null;
  /**
   * The public list, loaded on the server through the tagged cache (WEB-05). It puts real cards
   * in the first HTML (search engines, slow phones) and keeps the last good list on screen if
   * the API is down. null when the server had nothing: the browser then loads it and shows the
   * Error State with Retry if that fails too. Never sample data.
   */
  initialTrips?: TripSummary[] | null;
}

export function TripsCatalog({ initialSchoolCode, initialDestination = null, initialTrips = null }: TripsCatalogProps) {
  const router = useRouter();
  const pathname = usePathname();
  const normalizedInitial = initialSchoolCode?.trim().toUpperCase() || null;
  const [schoolCode, setSchoolCode] = useState<string | null>(normalizedInitial);
  const [prevInitial, setPrevInitial] = useState(normalizedInitial);
  if (prevInitial !== normalizedInitial) {
    // A client-side navigation changed ?school= (for example the header "Trips" link): follow the URL.
    setPrevInitial(normalizedInitial);
    setSchoolCode(normalizedInitial);
  }
  const [filters, setFilters] = useState<Filters>({ ...DEFAULT_FILTERS, destination: initialDestination });

  // WEB-22: a code is checked with POST /trips/resolve-code before any school trip is shown.
  const resolved = useQuery({
    queryKey: queryKeys.trips.resolveCode(schoolCode ?? ""),
    queryFn: () => api.trips.resolveCode(schoolCode ?? ""),
    enabled: Boolean(schoolCode),
    // Re-checked every 5 minutes, so a code the school rotates stops working without a reload.
    staleTime: 5 * 60_000,
  });
  const unlockedCode = schoolCode && resolved.isSuccess ? schoolCode : undefined;

  const trips = useQuery({
    queryKey: queryKeys.trips.list(unlockedCode),
    queryFn: () => api.trips.list(unlockedCode ? { school: unlockedCode } : undefined),
    initialData: unlockedCode ? undefined : (initialTrips ?? undefined),
    // The server list may come from an aged cache entry: show it at once, then refresh it in the background.
    initialDataUpdatedAt: 0,
    // Keep the public cards on screen while an unlocked list loads, but never carry a school's
    // trips over to another code or to the public list.
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[2] === "public" ? previous : undefined,
  });

  const changeSchoolCode = (code: string | null) => {
    if (code && code === schoolCode) {
      // Same code again (for example after a network error): ask the API once more.
      void resolved.refetch();
      return;
    }
    setSchoolCode(code);
    const params = new URLSearchParams(window.location.search);
    if (code) params.set("school", code);
    else params.delete("school");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const allTrips = useMemo(() => trips.data ?? [], [trips.data]);
  const visible = useMemo(() => applyFilters(allTrips, filters), [allTrips, filters]);
  const closingSoon = visible.filter((t) => t.bookingState === "closing_soon");
  const months = useMemo(() => monthOptions(allTrips), [allTrips]);
  const destinations = useMemo(() => groupByDestination(allTrips), [allTrips]);
  const destinationName = filters.destination
    ? (allTrips.find((t) => t.destination.id === filters.destination)?.destination.name ?? null)
    : null;

  const pickDestination = (destination: string) => {
    setFilters((f) => ({ ...f, destination }));
    document.getElementById("all-trips")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="flex min-w-0 flex-col gap-14 sm:gap-20">
      <CatalogFilters
        filters={filters}
        onChange={setFilters}
        months={months}
        destinationName={destinationName}
        schoolCode={
          <SchoolCodeField
            unlockedSchool={unlockedCode ? (resolved.data?.schoolName ?? null) : null}
            defaultCode={schoolCode ?? ""}
            pending={resolved.isFetching}
            error={schoolCode && resolved.isError ? getErrorMessage(resolved.error) : null}
            onSubmit={(code) => changeSchoolCode(code.toUpperCase())}
            onClear={() => changeSchoolCode(null)}
          />
        }
      />

      {trips.isPending ? (
        <CatalogSkeleton />
      ) : trips.isError ? (
        <ErrorState
          title="We couldn't load the trips"
          error={trips.error}
          onRetry={() => void trips.refetch()}
        />
      ) : allTrips.length === 0 ? (
        <EmptyState
          title="No trips open right now"
          description="New trips are added all the time. Plan one for your school and see an estimate straight away."
          action={<ButtonLink href="/plan-a-trip">Plan a school trip</ButtonLink>}
        />
      ) : (
        <>
          {closingSoon.length > 0 ? <ClosingSoonRail trips={closingSoon} schoolCode={unlockedCode ?? null} /> : null}

          <section id="all-trips" aria-labelledby="all-trips-title" className="scroll-mt-24">
            <h2 id="all-trips-title" className="text-4xl sm:text-5xl">
              All trips
            </h2>
            <p className="mt-2 text-lg text-muted">
              {filters.sort === "soonest" ? "Sorted by date." : "Sorted by price."}
            </p>

            {visible.length === 0 ? (
              <EmptyState
                className="mt-8"
                title="No trips match these filters"
                description="Try another month or trip type."
                action={
                  isFiltered(filters) ? (
                    <Button variant="outline" onClick={() => setFilters({ ...DEFAULT_FILTERS, sort: filters.sort })}>
                      Clear filters
                    </Button>
                  ) : null
                }
              />
            ) : (
              <ul className="mt-8 grid auto-rows-fr grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {visible.map((trip, index) => (
                  <li key={trip.id} className="min-w-0">
                    {/* Cards rise in by row as they scroll into view (WEB-03); h-full keeps equal heights (WEB-21). */}
                    <FadeIn className="h-full" delay={staggerDelay(index % 3)}>
                      <TripCard trip={trip} schoolCode={unlockedCode ?? null} priority={index < 3} />
                    </FadeIn>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <DestinationTiles groups={destinations} onPick={pickDestination} />
        </>
      )}

      <PlanTripCta />
    </div>
  );
}

function CatalogSkeleton() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading trips</span>
      <ul className="grid auto-rows-fr grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <li key={i} className="min-w-0">
            <TripCardSkeleton />
          </li>
        ))}
      </ul>
    </div>
  );
}
