import type { ReactNode } from "react";

/**
 * Dev A route group: public marketing pages (home, trips, trip page, Plan a Trip, contact, FAQ).
 * Indexed by search engines. The "(site)" folder name does not appear in URLs.
 */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return children;
}
