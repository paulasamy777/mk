"use client";

import { ChevronDown } from "lucide-react";
import { motion } from "motion/react";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import type { FaqEntry, FaqTab } from "@/types";

export const FAQ_TABS: Array<{ value: FaqTab; label: string }> = [
  { value: "parents", label: "Parents" },
  { value: "schools", label: "Schools" },
  { value: "students", label: "Students" },
];

/**
 * FAQ with three tabs: Parents, Schools, Students (WEB-111). Entries come from GET /site
 * (managed in the dashboard). Tabs follow the WAI-ARIA pattern: arrow keys, Home and End move between them.
 */
export function FaqTabs({ faq, initialTab = "parents" }: { faq: Record<FaqTab, FaqEntry[]>; initialTab?: FaqTab }) {
  const [active, setActive] = useState<FaqTab>(initialTab);
  const baseId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const select = (index: number) => {
    const tab = FAQ_TABS[(index + FAQ_TABS.length) % FAQ_TABS.length];
    setActive(tab.value);
    tabRefs.current[FAQ_TABS.indexOf(tab)]?.focus();
    // Keep the choice in the URL so a link can open the right tab (/faq#schools).
    window.history.replaceState(null, "", `#${tab.value}`);
  };

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const moves: Record<string, number> = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: FAQ_TABS.length - 1 };
    if (event.key in moves) {
      event.preventDefault();
      select(moves[event.key]);
    }
  };

  const entries = faq[active] ?? [];

  return (
    <div className="min-w-0">
      <div
        role="tablist"
        aria-label="Questions for"
        className="grid w-full grid-cols-3 gap-1 rounded-full border border-line bg-surface-1 p-1 sm:inline-grid sm:w-auto"
      >
        {FAQ_TABS.map((tab, index) => {
          const selected = tab.value === active;
          return (
            <button
              key={tab.value}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${tab.value}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => select(index)}
              onKeyDown={(e) => onKeyDown(e, index)}
              className={cn(
                "h-11 min-w-0 rounded-full px-2 text-sm font-semibold transition-colors xs:text-base sm:px-5",
                selected ? "bg-yellow text-on-yellow" : "text-muted hover:text-text",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <motion.div
        // Re-mounts per tab so the new answers fade in (WEB-03). Opacity only: no layout shift.
        key={active}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        role="tabpanel"
        id={`${baseId}-panel`}
        aria-labelledby={`${baseId}-tab-${active}`}
        tabIndex={0}
        className="mt-8 focus-visible:outline-offset-4"
      >
        {entries.length === 0 ? (
          <p className="rounded-card border border-dashed border-line px-5 py-8 text-center text-muted">
            No questions here yet. Ask us on WhatsApp and we&apos;ll answer.
          </p>
        ) : (
          <ul className="flex flex-col divide-y divide-line border-y border-line">
            {entries.map((entry) => (
              <li key={entry.id}>
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold sm:text-xl [&::-webkit-details-marker]:hidden">
                    <span className="min-w-0">{entry.question}</span>
                    <ChevronDown
                      aria-hidden="true"
                      className="size-5 shrink-0 text-muted transition-transform duration-200 group-open:rotate-180"
                    />
                  </summary>
                  <p className="max-w-3xl pb-6 text-muted">{entry.answer}</p>
                </details>
              </li>
            ))}
          </ul>
        )}
      </motion.div>
    </div>
  );
}
