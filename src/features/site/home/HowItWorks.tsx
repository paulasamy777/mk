import { FadeIn } from "@/components/motion/FadeIn";
import { cn } from "@/lib/cn";

/**
 * "How it works" (WEB-10, WEB-11). Step 3 uses the exact SRS copy:
 * "Parents pay a deposit and then installments. Everyone sees every date."
 * The payment provider is never named to families.
 */
export const HOW_IT_WORKS_STEPS = [
  {
    title: "Request",
    body: "Tell us the school, the group size and the dates. A trip planner usually replies within 30 minutes.",
  },
  {
    title: "Plan",
    body: "You get a quote with the full itinerary, the rooms and the transport. Change what you like.",
  },
  {
    title: "Pay in parts",
    body: "Parents pay a deposit and then installments. Everyone sees every date.",
  },
  {
    title: "Go",
    body: "We run the buses, the rooms and the days. You get the trip.",
  },
] as const;

export function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works-title" className="container-page py-16 sm:py-24">
      <p className="text-sm font-semibold tracking-[0.2em] text-muted uppercase">How it works</p>
      <h2 id="how-it-works-title" className="mt-4 max-w-4xl text-4xl sm:text-6xl">
        Four steps from hello to the coach.
      </h2>

      {/* Phones: a vertical timeline. Large screens: four columns on one line, as in 01-Home.jpg. */}
      <ol className="relative mt-12 grid grid-cols-1 gap-10 border-s border-line ps-6 lg:mt-16 lg:grid-cols-4 lg:gap-8 lg:border-s-0 lg:border-t lg:ps-0 lg:pt-10">
        {HOW_IT_WORKS_STEPS.map((step, index) => (
          <li key={step.title} className="relative min-w-0">
            <span
              aria-hidden="true"
              className={cn(
                "absolute -start-[1.84rem] top-1 size-3 rounded-full lg:start-0 lg:-top-[2.95rem]",
                index === 0 ? "bg-yellow" : "bg-text",
              )}
            />
            <FadeIn delay={index * 0.08}>
              <p className="text-sm font-semibold text-yellow">{String(index + 1).padStart(2, "0")}</p>
              <h3 className="mt-3 text-3xl">{step.title}</h3>
              <p className="mt-4 max-w-xs text-muted">{step.body}</p>
            </FadeIn>
          </li>
        ))}
      </ol>
    </section>
  );
}
