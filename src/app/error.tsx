"use client";

import { ErrorState } from "@/components/ui/ErrorState";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="container-page py-24">
      <ErrorState error={error} onRetry={reset} />
    </section>
  );
}
