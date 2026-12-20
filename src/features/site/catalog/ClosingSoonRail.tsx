"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useRef } from "react";
import type { TripSummary } from "@/types";
import { TripCard } from "./TripCard";

interface ClosingSoonRailProps {
  trips: TripSummary[];
  schoolCode: string | null;
}

/** WEB-24 "Closing soon" rail: a sideways list with arrow buttons on larger screens. */
export function ClosingSoonRail({ trips, schoolCode }: ClosingSoonRailProps) {
  const listRef = useRef<HTMLUListElement>(null);

  const scroll = (direction: 1 | -1) => {
    const list = listRef.current;
    if (!list) return;
    const card = list.querySelector("li");
    const step = card ? card.getBoundingClientRect().width + 24 : list.clientWidth * 0.8;
    list.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  return (
    <section aria-labelledby="closing-soon-title" className="flex min-w-0 flex-col gap-6">
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h2 id="closing-soon-title" className="text-4xl sm:text-5xl">
            Closing soon
          </h2>
          <p className="mt-2 text-lg text-muted">Sign-ups for these close in the next few weeks.</p>
        </div>
        {trips.length > 1 ? (
          <div className="hidden shrink-0 gap-3 sm:flex">
            <RailButton label="Previous trips" onClick={() => scroll(-1)}>
              <ArrowLeft aria-hidden="true" className="size-5" />
            </RailButton>
            <RailButton label="Next trips" onClick={() => scroll(1)}>
              <ArrowRight aria-hidden="true" className="size-5" />
            </RailButton>
          </div>
        ) : null}
      </div>

      <ul
        ref={listRef}
        className="flex min-w-0 snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] sm:gap-6"
      >
        {trips.map((trip) => (
          <li key={trip.id} className="w-[85%] shrink-0 snap-start xs:w-80 sm:w-[21.25rem]">
            <TripCard trip={trip} schoolCode={schoolCode} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function RailButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="inline-flex size-12 items-center justify-center rounded-full border border-line text-text transition-colors hover:border-muted"
    >
      {children}
    </button>
  );
}
