"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { queryKeys } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { useBookingDraftStore } from "@/stores/bookingDraftStore";
import type { AuthSession } from "@/types";
import { DEFAULT_AFTER_SIGN_IN, safeNext } from "./returnTo";

/**
 * Stores the session and sends the family back where they came from (WEB-44):
 * the `?next=` path first, then the path the auth guard saved, then My Trips.
 */
export function useAfterAuthRedirect(next: string | null) {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useCallback(
    (session: AuthSession) => {
      const { setSession, setReturnTo, returnTo } = useAuthStore.getState();
      // Nothing cached for a previous account may show for this one (trips, bookings, passes).
      queryClient.clear();
      // A booking draft started by another account is dropped; the same account keeps it (WEB-44).
      const draft = useBookingDraftStore.getState();
      if (draft.ownerId !== null && draft.ownerId !== session.account.id) draft.reset();
      setSession(session);
      queryClient.setQueryData(queryKeys.me.account, session.account);
      const destination = safeNext(next) ?? safeNext(returnTo) ?? DEFAULT_AFTER_SIGN_IN;
      setReturnTo(null);
      router.replace(destination);
    },
    [next, queryClient, router],
  );
}
