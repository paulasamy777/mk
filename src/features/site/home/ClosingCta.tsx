import { ArrowRight, MessageCircle } from "lucide-react";
import Link from "next/link";

/** Yellow closing CTA (WEB-10). Dark text on yellow, always (UX-02). */
export function ClosingCta({ whatsappUrl }: { whatsappUrl: string | null }) {
  const secondary =
    "inline-flex h-14 items-center justify-center gap-2 rounded-full border border-on-yellow px-7 font-semibold text-on-yellow transition-colors hover:bg-on-yellow/10";
  return (
    <section aria-labelledby="closing-cta-title" className="bg-yellow text-on-yellow">
      <div className="container-page py-20 sm:py-32">
        <h2 id="closing-cta-title" className="max-w-4xl text-5xl sm:text-8xl">
          Plan the trip they will talk about.
        </h2>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            href="/plan-a-trip"
            className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-ink px-7 font-semibold text-yellow transition-colors hover:bg-surface-1"
          >
            Request a trip
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
          {whatsappUrl ? (
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={secondary}>
              <MessageCircle aria-hidden="true" className="size-5" />
              WhatsApp us
            </a>
          ) : (
            <Link href="/contact" className={secondary}>
              <MessageCircle aria-hidden="true" className="size-5" />
              Talk to a planner
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
