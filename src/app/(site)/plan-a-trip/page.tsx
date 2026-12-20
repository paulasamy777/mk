import type { Metadata } from "next";
import { getSiteOrNull } from "@/features/site/data";
import { upcomingMonths } from "@/features/site/plan/plan";
import { PlanTrip } from "@/features/site/plan/PlanTrip";
import { pageMetadata } from "@/features/site/seo/metadata";

// Owner: Dev A. WEB-100..105, designs 25-Plan-a-Trip-Where-and-When.jpg, 26-Plan-a-Trip-Group-Size.jpg
export const metadata: Metadata = pageMetadata({
  title: "Plan a school trip",
  description: "Five short questions and a live price estimate. A trip planner replies on WhatsApp.",
  path: "/plan-a-trip",
});

// The month list starts at the current month, so rebuild the page at least hourly.
export const revalidate = 3600;

export default async function PlanATripPage() {
  const site = await getSiteOrNull();
  // Months are worked out here, on the server, so the browser renders exactly the same options.
  const months = upcomingMonths(new Date());

  return (
    // Inputs keep clear of the phone estimate bar when they scroll into view on focus (WEB-104).
    <div className="flex min-w-0 flex-1 flex-col [&_input]:scroll-mb-28 [&_textarea]:scroll-mb-28">
      <div className="container-page flex min-w-0 flex-col gap-8 py-12 sm:gap-10 sm:py-16">
        <header className="max-w-2xl">
          <h1 className="text-5xl sm:text-7xl">Plan a school trip</h1>
          <p className="mt-3 text-lg text-muted">Five short questions. Your estimate updates as you go.</p>
        </header>
        <PlanTrip destinations={site?.destinations ?? []} months={months} />
      </div>
    </div>
  );
}
