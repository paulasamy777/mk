"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { api } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { useBookingDraftStore } from "@/stores/bookingDraftStore";

/** Signs out on the API (best effort), clears the stored session and cached family data. */
export function useSignOut() {
  const router = useRouter();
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
      setPending(false);
      router.replace("/");
    }
  }, [queryClient, router]);

  return { signOut, pending };
}
