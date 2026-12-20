import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { ContactPage } from "@/features/site/contact/ContactPage";
import { getSiteOrNull } from "@/features/site/data";
import { pageMetadata } from "@/features/site/seo/metadata";

// Owner: Dev A. WEB-110, WEB-112
export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description: "Talk to a TripIt trip planner on WhatsApp, by phone or by email.",
  path: "/contact",
});

export default async function Contact() {
  const site = await getSiteOrNull();

  return (
    <div className="container-page flex min-w-0 flex-col gap-10 py-12 sm:gap-14 sm:py-16">
      <header className="max-w-2xl">
        <h1 className="text-5xl sm:text-7xl">Talk to a planner</h1>
        <p className="mt-3 text-lg text-muted">Real people who plan the trips. Most replies come within 30 minutes.</p>
      </header>
      {site ? (
        <ContactPage site={site} />
      ) : (
        <ErrorState
          title="We couldn't load our contact details"
          message="Please try again in a moment."
        />
      )}
      {!site ? (
        <ButtonLink href="/contact" variant="outline" className="self-start">
          Try again
        </ButtonLink>
      ) : null}
    </div>
  );
}
