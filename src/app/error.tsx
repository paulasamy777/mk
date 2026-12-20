"use client";

import { ErrorState } from "@/components/ui/ErrorState";

export default function Error({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <section className="container-page py-24">
      <ErrorState error={error} onRetry={retry} />
    </section>
  );
}
