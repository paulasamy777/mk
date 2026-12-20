"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { isApiError } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { redirectToSignIn } from "./RequireAuth";

/** When an API call says the session is no longer valid (401), clear it and ask the family to sign in again. */
export function useUnauthorizedRedirect(error: unknown) {
  const router = useRouter();
  const queryClient = useQueryClient();
  useEffect(() => {
    if (isApiError(error) && error.status === 401) {
      useAuthStore.getState().clear();
      queryClient.clear();
      redirectToSignIn(router);
    }
  }, [error, queryClient, router]);
}
