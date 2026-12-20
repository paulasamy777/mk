import { MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { FadeIn } from "@/components/motion/FadeIn";
import { ErrorState } from "@/components/ui/ErrorState";
import { getSiteOrNull } from "@/features/site/data";
import { FaqWithHash } from "@/features/site/faq/FaqHashTab";
import { pageMetadata } from "@/features/site/seo/metadata";
import { JsonLd } from "@/features/site/seo/JsonLd";
import { faqJsonLd } from "@/features/site/seo/structured-data";
import { RefreshButton } from "@/features/site/RefreshButton";

// Owner: Dev A. WEB-111, WEB-112
export const metadata: Metadata = pageMetadata({
  title: "FAQ",
  description: "Answers for parents, schools and students about TripIt trips, payments and bookings.",
  path: "/faq",
});

export default async function FaqPage() {
  const site = await getSiteOrNull();

  return (
    <div className="container-page flex min-w-0 flex-col gap-10 py-12 sm:gap-14 sm:py-16">
      {site && <JsonLd data={faqJsonLd(site.faq)} />}
      <header className="max-w-2xl">
        <h1 className="text-5xl sm:text-7xl">Questions, answered</h1>
        <p className="mt-3 text-lg text-muted">Pick who you are to see the questions we hear most.</p>
      </header>

      {site ? (
        <FaqWithHash faq={site.faq} />
      ) : (
        <div className="flex flex-col items-center gap-4">
          <ErrorState title="We couldn't load the questions" message="Please try again in a moment." className="w-full" />
          <RefreshButton />
        </div>
      )}

      <FadeIn>
        <section className="flex flex-col gap-4 rounded-card border border-line bg-surface-1 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="min-w-0">
            <h2 className="text-2xl sm:text-3xl">Still have a question?</h2>
            <p className="mt-1 text-muted">A planner will answer, usually within 30 minutes.</p>
          </div>
          <Link
            href="/contact"
            className="inline-flex h-12 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-yellow px-6 font-semibold text-on-yellow transition-colors hover:bg-yellow-hover sm:self-auto"
          >
            <MessageCircle aria-hidden="true" className="size-4" />
            Talk to a planner
          </Link>
        </section>
      </FadeIn>
    </div>
  );
}
