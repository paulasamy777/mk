import { Star } from "lucide-react";
import Link from "next/link";
import type { SchoolRef } from "@/types";

const VISIBLE_CHIPS = 11;

/**
 * Schools proof (WEB-10): quote plus partner-school chips from GET /site (WEB-12).
 * id="schools" is where the header's "For schools" placeholder link lands (Open point, no page).
 */
export function SchoolsProof({ schools }: { schools: SchoolRef[] }) {
  const visible = schools.slice(0, VISIBLE_CHIPS);
  const more = schools.length - visible.length;

  return (
    <section id="schools" aria-labelledby="schools-title" className="container-page scroll-mt-24 py-16 sm:py-24">
      <div className="grid grid-cols-1 gap-10 rounded-[1.5rem] border border-line bg-surface-1 p-6 sm:p-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-16 lg:p-16">
        <figure className="min-w-0">
          <p id="schools-title" className="text-sm font-semibold tracking-[0.2em] text-muted uppercase">
            For schools
          </p>
          <blockquote className="mt-6 font-display text-3xl leading-tight font-bold tracking-tight sm:text-5xl">
            &ldquo;Parents knew every payment date before we left.&rdquo;
          </blockquote>
          <figcaption className="mt-6">
            <span role="img" className="flex gap-1 text-yellow" aria-label="5 out of 5 stars">
              {Array.from({ length: 5 }, (_, i) => (
                <Star key={i} aria-hidden="true" className="size-5 fill-current" />
              ))}
            </span>
            <span className="mt-3 block text-muted">Mrs Heba Salem · Modern English School</span>
          </figcaption>
        </figure>

        {schools.length > 0 ? (
          <div className="min-w-0">
            {/* The total lives in the stats row; this list is the schools GET /site names. */}
            <p className="text-lg font-semibold">Some of our partner schools</p>
            <ul className="mt-6 flex flex-wrap gap-2.5">
              {visible.map((school) => (
                <li
                  key={school.id}
                  className="rounded-full border border-line bg-surface-2 px-4 py-2 text-sm font-semibold break-words"
                >
                  {school.name}
                </li>
              ))}
              {more > 0 ? (
                <li>
                  <Link
                    href="/plan-a-trip"
                    className="inline-flex rounded-full bg-yellow px-4 py-2 text-sm font-semibold text-on-yellow hover:bg-yellow-hover"
                  >
                    +{more} more
                  </Link>
                </li>
              ) : null}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}
