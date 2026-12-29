"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { api } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { useBookingDraftStore } from "@/stores/bookingDraftStore";

/** Signs out on the API (best effort), clears the stored session and cached family data. */
export function useSignOut() {
  const queryClient = useQueryClient();
  const [pending, setPending] = useState(false);

  const signOut = useCallback(async () => {
    setPending(true);
    try {
      await api.auth.signOut();
    } catch {
      // The local session is cleared either way.
    } finally {
      useAuthStore.getState().clear();
      useBookingDraftStore.getState().reset();
      queryClient.clear();
      // A full load, so nothing of this family stays in memory and a private page cannot redirect first.
      window.location.replace("/");
    }
  }, [queryClient]);

  return { signOut, pending };
}
