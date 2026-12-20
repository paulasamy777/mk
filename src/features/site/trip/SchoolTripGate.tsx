"use client";

import { useMutation } from "@tanstack/react-query";
import { Lock } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { api, getErrorMessage } from "@/lib/api";
import { SchoolCodeField } from "@/features/site/catalog/SchoolCodeField";

interface SchoolTripGateProps {
  /** The code in the URL, when it was checked on the server and does not unlock this trip. */
  rejectedCode: string | null;
}

/**
 * Finalized decision "School-only trip gate" (WEB-25): a school trip's page shows nothing about
 * the trip until a matching school code is used. The code is checked here first for instant
 * feedback, then the page reloads with `?school=CODE` and the server checks it again before
 * rendering any trip detail, so the details never reach a browser without a valid code.
 */
export function SchoolTripGate({ rejectedCode }: SchoolTripGateProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [navigating, startTransition] = useTransition();
  const check = useMutation({
    mutationFn: (code: string) => api.trips.resolveCode(code),
    onSuccess: (_result, code) => {
      startTransition(() => router.replace(`${pathname}?school=${encodeURIComponent(code)}`, { scroll: false }));
    },
  });

  // The server said no to the code in the URL: nothing typed since, or the same code came back.
  const serverRejected =
    rejectedCode !== null && (check.isIdle || (check.isSuccess && !navigating && check.variables === rejectedCode));
  const error = check.isError
    ? getErrorMessage(check.error)
    : serverRejected
      ? "That code doesn't unlock this trip. Check it with your school."
      : null;

  return (
    <section
      aria-labelledby="school-gate-title"
      className="container-page flex flex-1 flex-col items-start justify-center gap-6 py-20 sm:py-28"
    >
      <span className="inline-flex size-12 items-center justify-center rounded-full bg-surface-2">
        <Lock aria-hidden="true" className="size-5 text-yellow" />
      </span>
      <h1 id="school-gate-title" className="max-w-3xl text-5xl sm:text-7xl">
        This trip is for one school
      </h1>
      <p className="max-w-xl text-lg text-muted">
        Enter the school code from your school&apos;s message to see the trip and book.
      </p>
      <SchoolCodeField
        unlockedSchool={null}
        defaultCode={rejectedCode ?? ""}
        pending={check.isPending || navigating}
        error={error}
        onSubmit={(code) => check.mutate(code.toUpperCase())}
        onClear={() => check.reset()}
        className="w-full max-w-sm"
      />
      <ButtonLink href="/trips" variant="outline">
        See all trips
      </ButtonLink>
    </section>
  );
}
