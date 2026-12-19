import type { Metadata } from "next";
import type { ReactNode } from "react";

/**
 * Dev B route group: sign-in/up, password, booking, payment return, confirmation,
 * My Trips and guardian signing. Every route here is private and noindex (WEB-04).
 * The "(family)" folder name does not appear in URLs.
 */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function FamilyLayout({ children }: { children: ReactNode }) {
  return children;
}
