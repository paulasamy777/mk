import { CheckCircle2, MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { getSiteOrNull } from "@/features/site/data";
import { ResetPlanDraft } from "@/features/site/plan/ResetPlanDraft";

// Owner: Dev A. WEB-103, WEB-105: Plan a Trip success state.
export const metadata: Metadata = {
  title: "Request sent",
  // A confirmation page has nothing for search engines.
  robots: { index: false, follow: false },
};

interface Props {
  searchParams: Promise<{ ref?: string | string[] }>;
}

export default async function PlanSentPage({ searchParams }: Props) {
  const { ref } = await searchParams;
  const reference = typeof ref === "string" ? ref.slice(0, 64) : null;
  const site = await getSiteOrNull();

  return (
    <section className="container-page flex flex-1 flex-col items-start justify-center gap-6 py-20 sm:py-28">
      <ResetPlanDraft />
      <CheckCircle2 aria-hidden="true" className="size-12 text-success" />
      <h1 className="text-5xl sm:text-7xl">Request sent</h1>
      <div className="flex max-w-xl flex-col gap-3 text-lg text-muted">
        {/* WEB-105: tell the family when to expect a reply. */}
        <p>
          A trip planner will send you a quote on WhatsApp, usually within 30 minutes during working hours.
        </p>
        {site?.contactLine ? <p>{site.contactLine}</p> : null}
        {reference ? (
          <p className="text-base">
            Your reference: <span className="font-semibold break-all text-text">{reference}</span>
          </p>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-3">
        <ButtonLink href="/trips">See open trips</ButtonLink>
        {site?.whatsappUrl ? (
          <a
            href={site.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-line px-6 font-semibold hover:border-muted"
          >
            <MessageCircle aria-hidden="true" className="size-4" />
            WhatsApp a planner
          </a>
        ) : null}
      </div>
    </section>
  );
}
