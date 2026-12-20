import { ButtonLink } from "@/components/ui/Button";

/** Friendly state for an unknown or unpublished trip slug (GET /trips/:slug → 404). */
export default function TripNotFound() {
  return (
    <section className="container-page flex flex-1 flex-col items-start justify-center gap-6 py-24">
      <h1 className="text-5xl sm:text-7xl">We can&apos;t find that trip</h1>
      <p className="max-w-md text-lg text-muted">
        It may have ended or the link may be wrong. Have a look at the trips open now.
      </p>
      <div className="flex flex-wrap gap-3">
        <ButtonLink href="/trips">See all trips</ButtonLink>
        <ButtonLink href="/plan-a-trip" variant="outline">
          Plan a school trip
        </ButtonLink>
      </div>
    </section>
  );
}
