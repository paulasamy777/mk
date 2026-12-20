"use client";

import { ButtonLink } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";

/**
 * The trip API failed for a reason other than "not found" (that one shows not-found.tsx).
 * Keeps the family on the page with a retry, and a way back to the catalog.
 */
export default function TripError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <section className="container-page flex flex-1 flex-col gap-6 py-16 sm:py-24">
      <ErrorState title="We couldn't load this trip" error={error} onRetry={retry} />
      <ButtonLink href="/trips" variant="outline" className="self-center">
        See all trips
      </ButtonLink>
    </section>
  );
}
