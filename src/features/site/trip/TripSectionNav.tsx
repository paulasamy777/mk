"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { TRIP_SECTIONS, type TripSectionId } from "./trip";

/** Distance from the top of the window where a section counts as "current": just under the sticky bars. */
const ACTIVE_LINE_PX = 160;

/**
 * Sticky tab row under the header (03-Trip-Page.jpg). Scrolls sideways on phones and
 * underlines the section in view. Plain anchor links, so it works without JavaScript too.
 */
export function TripSectionNav() {
  const [active, setActive] = useState<TripSectionId>("overview");
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const sections = TRIP_SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (sections.length === 0) return;

    // The current section is the last one whose top has passed the line under the sticky bars.
    // Above the first section (the hero) it is the first one; at the very bottom it is the last,
    // even when the last section is too short to reach the line.
    let frame = 0;
    const update = () => {
      frame = 0;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      let current = sections[0];
      if (atBottom) {
        current = sections[sections.length - 1];
      } else {
        for (const section of sections) {
          if (section.getBoundingClientRect().top <= ACTIVE_LINE_PX) current = section;
        }
      }
      setActive(current.id as TripSectionId);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // On phones the tab row scrolls sideways: keep the current tab in sight.
  useEffect(() => {
    const list = listRef.current;
    const link = list?.querySelector<HTMLElement>(`a[href="#${active}"]`);
    if (!list || !link) return;
    const left = link.offsetLeft - list.offsetLeft;
    if (left < list.scrollLeft || left + link.offsetWidth > list.scrollLeft + list.clientWidth) {
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      list.scrollTo({ left: Math.max(0, left - 16), behavior: reduceMotion ? "auto" : "smooth" });
    }
  }, [active]);

  return (
    <nav
      aria-label="Trip sections"
      className="sticky top-16 z-30 border-b border-line bg-ink/90 backdrop-blur-md sm:top-20"
    >
      <ul ref={listRef} className="container-page flex gap-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
