import { ArrowRight } from "lucide-react";
import Link from "next/link";

/** Yellow closing block on /trips (02-Trips-Catalog.jpg). Dark text on yellow (UX-02). */
export function PlanTripCta() {
  return (
    <section className="flex flex-col gap-6 rounded-card bg-yellow p-6 text-on-yellow sm:p-12 md:flex-row md:items-center md:justify-between">
      <div className="min-w-0">
        <h2 className="text-3xl sm:text-5xl">Not seeing your school&apos;s trip?</h2>
        <p className="mt-3 text-base sm:text-lg">
          Plan one with us. Tell us where, when and how many, and see an estimate straight away.
        </p>
      </div>
      <Link
        href="/plan-a-trip"
        className="inline-flex h-12 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-ink px-6 font-semibold text-yellow transition-colors hover:bg-surface-1 md:self-auto"
      >
        Plan a school trip
        <ArrowRight aria-hidden="true" className="size-4" />
      </Link>
    </section>
  );
}
