"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Account, AuthSession } from "@/types";

/**
 * Website auth state. The website keeps a bearer token (ENG-01) and sends it on every API call.
 * Pure state only: call `api.auth.*` in your feature, then `setSession` / `clear` here.
 * Owner: Dev B.
 */
interface AuthState {
  token: string | null;
  account: Account | null;
  /** Where to send the family after sign-in (WEB-44: back to the same booking step). */
  returnTo: string | null;
  /** True once persisted state has loaded in the browser. Render auth-dependent UI only after this. */
  hydrated: boolean;
  setSession: (session: AuthSession) => void;
  setAccount: (account: Account) => void;
  setReturnTo: (path: string | null) => void;
  clear: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      account: null,
      returnTo: null,
      hydrated: false,
      setSession: ({ token, account }) => set({ token, account }),
      setAccount: (account) => set({ account }),
      setReturnTo: (returnTo) => set({ returnTo }),
      clear: () => set({ token: null, account: null, returnTo: null }),
    }),
    {
      name: "tripit-auth",
      storage: createJSONStorage(() => localStorage),
      partialize: ({ token, account, returnTo }) => ({ token, account, returnTo }),
    },
  ),
);

// Mark the store hydrated once localStorage has been read. This cannot live in
// onRehydrateStorage: localStorage is synchronous, so that callback runs while
// `useAuthStore` is still being created and the setState call is lost.
// Server renders and the first client render both see `hydrated: false`
// (zustand uses the initial state as the server snapshot), so there is no mismatch.
if (typeof window !== "undefined") {
  const markHydrated = () => useAuthStore.setState({ hydrated: true });
  try {
    if (useAuthStore.persist.hasHydrated()) markHydrated();
    else useAuthStore.persist.onFinishHydration(markHydrated);
  } catch {
    // Storage blocked or unreadable: carry on signed out instead of waiting forever.
    markHydrated();
  }
}

export const selectIsSignedIn = (state: AuthState) => Boolean(state.token);
