"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import { selectIsSignedIn, useAuthStore } from "@/stores/authStore";
import { withNext } from "./returnTo";

/** Current path + query, read in the browser so pages don't need useSearchParams + Suspense. */
function currentPath(): string {
  return `${window.location.pathname}${window.location.search}`;
}

/**
 * Sends a signed-out visitor to /sign-in and remembers where they were (WEB-44).
 * Call it from any private page: booking, payment return, My Trips.
 */
export function redirectToSignIn(router: ReturnType<typeof useRouter>) {
  const here = currentPath();
  useAuthStore.getState().setReturnTo(here);
  router.replace(withNext("/sign-in", here));
}

/** Returns true once the visitor is known to be signed in; redirects them to sign in otherwise. */
export function useRequireAuth(): boolean {
  const router = useRouter();
  const hydrated = useAuthStore((s) => s.hydrated);
  const isSignedIn = useAuthStore(selectIsSignedIn);

  useEffect(() => {
    if (hydrated && !isSignedIn) redirectToSignIn(router);
  }, [hydrated, isSignedIn, router]);

  return hydrated && isSignedIn;
}

function GuardSkeleton() {
  return (
    <div className="container-page flex flex-col gap-4 py-10" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading…</span>
      <Skeleton className="h-10 w-2/3 max-w-sm" />
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-40 w-full" />
    </div>
  );
}

/**
 * Auth guard for private routes. Renders a skeleton until the stored session is read,
 * then either the page or a redirect to /sign-in?next=<this page>.
 */
export function RequireAuth({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  const ready = useRequireAuth();
  if (!ready) return <>{fallback ?? <GuardSkeleton />}</>;
  return <>{children}</>;
}
