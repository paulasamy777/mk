"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { TRIP_SECTIONS, type TripSectionId } from "./trip";

/**
 * Sticky tab row under the header (03-Trip-Page.jpg). Scrolls sideways on phones and
 * underlines the section in view. Plain anchor links, so it works without JavaScript too.
 */
export function TripSectionNav() {
  const [active, setActive] = useState<TripSectionId>("overview");

  useEffect(() => {
    const sections = TRIP_SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length === 0) return;
        const top = visible.reduce((a, b) => (a.boundingClientRect.top < b.boundingClientRect.top ? a : b));
        setActive(top.target.id as TripSectionId);
      },
      // A section counts as "in view" once it reaches the band just under the sticky bars.
      { rootMargin: "-140px 0px -55% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  return (
    <nav
      aria-label="Trip sections"
      className="sticky top-16 z-30 border-b border-line bg-ink/90 backdrop-blur-md sm:top-20"
    >
      <ul className="container-page flex gap-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {TRIP_SECTIONS.map((section) => (
          <li key={section.id} className="shrink-0">
            <a
              href={`#${section.id}`}
              aria-current={active === section.id ? "true" : undefined}
              className={cn(
                "-mb-px inline-flex h-12 items-center border-b-2 text-base whitespace-nowrap transition-colors sm:h-14",
                active === section.id
                  ? "border-yellow font-medium text-text"
                  : "border-transparent text-muted hover:text-text",
              )}
            >
              {section.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
