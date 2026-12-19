"use client";

import { Menu, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";
import { selectIsSignedIn, useAuthStore } from "@/stores/authStore";
import { Logo } from "./Logo";

/**
 * WEB-01: logo, Trips, Destinations, For schools, Films, My trips (avatar when signed in)
 * and the yellow primary button. Phones get a menu sheet.
 */
export function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const isSignedIn = useAuthStore(selectIsSignedIn);
  const hydrated = useAuthStore((s) => s.hydrated);
  const account = useAuthStore((s) => s.account);
  const initials = account ? `${account.firstName[0] ?? ""}${account.lastName[0] ?? ""}` : "";

  const isActive = (href: string) => {
    // Section links (with #) are never marked active; only real routes are.
    if (href.includes("#")) return false;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-ink/85 backdrop-blur-md">
      <div className="container-page flex h-16 items-center gap-4 sm:h-20">
        <Logo priority />

        <nav aria-label="Main" className="mx-auto hidden items-center gap-8 lg:flex">
          {siteConfig.headerNav.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className={cn(
                "text-base transition-colors hover:text-text",
                isActive(link.href) ? "font-semibold text-text" : "text-muted",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ms-auto flex items-center gap-2 sm:gap-3 lg:ms-0">
          <Link
            href={siteConfig.myTrips.href}
            className="hidden items-center gap-2 rounded-full px-3 py-2 text-base text-muted transition-colors hover:text-text md:inline-flex"
          >
            {hydrated && isSignedIn ? (
              <span
                aria-hidden="true"
                className="inline-flex size-8 items-center justify-center rounded-full bg-surface-2 text-sm font-semibold text-text"
              >
                {initials || <UserRound className="size-4" />}
              </span>
            ) : null}
            {siteConfig.myTrips.label}
          </Link>

          <ButtonLink href={siteConfig.primaryCta.href} size="sm" className="sm:h-11 sm:px-6">
            {siteConfig.primaryCta.label}
          </ButtonLink>

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="inline-flex size-11 items-center justify-center rounded-full text-text hover:bg-surface-2 lg:hidden"
            aria-label="Open menu"
            aria-expanded={menuOpen}
          >
            <Menu aria-hidden="true" className="size-6" />
          </button>
        </div>
      </div>

      <Sheet open={menuOpen} onClose={() => setMenuOpen(false)} title="Menu" side="right">
        <nav aria-label="Mobile" className="flex flex-col gap-1">
          {[...siteConfig.headerNav, siteConfig.myTrips].map((link) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className={cn(
                "rounded-xl px-3 py-3 font-display text-2xl font-bold transition-colors hover:bg-surface-2",
                isActive(link.href) ? "text-yellow" : "text-text",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <ButtonLink
          href={siteConfig.primaryCta.href}
          onClick={() => setMenuOpen(false)}
          size="lg"
          className="mt-6 w-full"
        >
          {siteConfig.primaryCta.label}
        </ButtonLink>
      </Sheet>
    </header>
  );
}
