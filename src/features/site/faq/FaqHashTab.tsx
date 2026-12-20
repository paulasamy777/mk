"use client";

import { useSyncExternalStore } from "react";
import type { FaqEntry, FaqTab } from "@/types";
import { FAQ_TABS, FaqTabs } from "./FaqTabs";

function readHashTab(): FaqTab {
  const hash = window.location.hash.slice(1);
  return FAQ_TABS.some((t) => t.value === hash) ? (hash as FaqTab) : "parents";
}

const subscribe = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
};

/**
 * Opens the tab named in the URL hash (/faq#students). The server always renders "parents";
 * the browser switches after hydration, so there is no hydration mismatch.
 */
export function FaqWithHash({ faq }: { faq: Record<FaqTab, FaqEntry[]> }) {
  const tab = useSyncExternalStore(subscribe, readHashTab, () => "parents" as FaqTab);
  // key remounts the tabs when the hash names another tab (for example a link from elsewhere on the site).
  return <FaqTabs key={tab} faq={faq} initialTab={tab} />;
}
