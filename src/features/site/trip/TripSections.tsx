import { Bus, Check, Clock, Info, Minus, Moon, Users, Utensils } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { formatCairoDate, formatEgpFromPiastres } from "@/lib/format";
import type { PaymentPlan, Trip } from "@/types";
import { formatCardDates } from "@/features/site/catalog/catalog";
import {
  formatDueDate,
  formatMeals,
  howToBookSteps,
  itineraryDayLabel,
  lateFeeText,
  payInFullOffer,
  planPaymentCount,
  planTotal,
  refundRows,
  sectionNumber,
  siblingDiscountText,
  totalLabel,
  tripLengthLong,
  TRIP_SECTIONS,
  type TripSectionId,
} from "./trip";

/** One numbered section (WEB-30). `scroll-mt` keeps the heading clear of the sticky header and tabs. */
function Section({ id, children, className }: { id: TripSectionId; children: ReactNode; className?: string }) {
  const title = TRIP_SECTIONS.find((s) => s.id === id)?.title ?? id;
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn("scroll-mt-36 border-t border-line pt-10 sm:scroll-mt-40 sm:pt-14", className)}
    >
      <h2 id={`${id}-title`} className="flex items-baseline gap-3 text-3xl sm:text-5xl">
        <span className="font-sans text-sm font-semibold tracking-normal text-yellow">{sectionNumber(id)}</span>
        {title}
      </h2>
      <div className="mt-6 sm:mt-8">{children}</div>
    </section>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-xl border border-line bg-surface-1 px-4 py-3">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 font-semibold break-words">{value}</p>
    </div>
  );
}

function BulletList({ items, tone }: { items: string[]; tone: "check" | "minus" | "dot" }) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-base sm:text-lg">
          {tone === "check" ? (
            <Check aria-hidden="true" className="mt-1 size-5 shrink-0 text-success" />
          ) : tone === "minus" ? (
            <Minus aria-hidden="true" className="mt-1 size-5 shrink-0 text-muted" />
          ) : (
            <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-yellow" />
          )}
          <span className="min-w-0">{item}</span>
        </li>
      ))}
    </ul>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-card border border-dashed border-line px-5 py-6 text-muted">{children}</p>;
}

export function OverviewSection({ trip }: { trip: Trip }) {
  return (
    <Section id="overview" className="border-t-0 pt-0 sm:pt-0">
      <p className="max-w-3xl font-display text-xl leading-snug sm:text-2xl">{trip.summary}</p>
      <div className="mt-6 grid grid-cols-1 gap-3 xs:grid-cols-2 lg:grid-cols-4">
        <Fact label="Dates" value={formatCardDates(trip.startDate, trip.endDate)} />
        <Fact label="Length" value={tripLengthLong(trip)} />
        <Fact label="Destination" value={trip.destination.name} />
        <Fact label="Who can book" value={trip.school ? trip.school.name : "Open to everyone"} />
      </div>
    </Section>
  );
}

export function HowToBookSection({ trip }: { trip: Trip }) {
  const steps = howToBookSteps(trip);
  return (
    <Section id="how-to-book">
      <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => (
          <li key={step.title} className="flex min-w-0 gap-3 rounded-card border border-line bg-surface-1 p-4 lg:flex-col">
            <span
              aria-hidden="true"
              className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-surface-2 text-sm font-semibold"
            >
              {index + 1}
            </span>
            <div className="min-w-0">
              <p className="font-semibold">{step.title}</p>
              <p className="mt-1 text-sm text-muted">{step.detail}</p>
            </div>
          </li>
        ))}
      </ol>
      {trip.requireGuardian ? (
        <p className="mt-4 flex gap-2 text-sm text-muted">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          This trip needs a parent or guardian&apos;s permission. Payment opens once they sign.
        </p>
      ) : null}
    </Section>
  );
}

export function ItinerarySection({ trip }: { trip: Trip }) {
  return (
    <Section id="itinerary">
      {trip.itinerary.length === 0 ? (
        <Empty>The day-by-day plan is being finalised. It will appear here before departure.</Empty>
      ) : (
        <ol className="flex flex-col gap-4">
          {trip.itinerary.map((day) => (
            <li key={day.day} className="rounded-card border border-line bg-surface-1 p-5 sm:p-6">
              <p className="text-sm font-semibold tracking-wider text-yellow uppercase">
                {itineraryDayLabel(trip.startDate, day.day)}
              </p>
              <h3 className="mt-2 text-2xl">{day.title}</h3>
              <p className="mt-3 text-muted">{day.description}</p>
              <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <Utensils aria-hidden="true" className="size-4 text-muted" />
                  <dt className="text-muted">Meals:</dt>
                  <dd>{formatMeals(day.meals)}</dd>
                </div>
                <div className="flex items-center gap-2">
                  <Moon aria-hidden="true" className="size-4 text-muted" />
                  <dt className="text-muted">Night:</dt>
                  <dd>{day.overnight ?? "Home"}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ol>
      )}
    </Section>
  );
}

export function TransportSection({ trip }: { trip: Trip }) {
  return (
    <Section id="transport-and-stay">
      {trip.transportAndStay.length === 0 ? (
        <Empty>Transport and stay details will be posted here.</Empty>
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {trip.transportAndStay.map((item, index) => (
            <li key={item} className="flex min-w-0 gap-3 rounded-card border border-line bg-surface-1 p-4">
              {index === 0 ? (
                <Bus aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-yellow" />
              ) : (
                <Users aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-yellow" />
              )}
              <span className="min-w-0">{item}</span>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

function PlanTable({ plan, trip }: { plan: PaymentPlan; trip: Trip }) {
  const rows = [
    { label: "Deposit", detail: "When you book", amount: plan.deposit, first: true },
    ...plan.installments.map((row) => ({
      label: row.label,
      detail: `Due ${formatDueDate(row.dueDate)}`,
      amount: row.amount,
      first: false,
    })),
  ];
  return (
    <div className="overflow-hidden rounded-card border border-line">
      <div className="flex items-center justify-between gap-3 bg-surface-1 px-4 py-3 sm:px-5">
        <h3 className="font-sans text-base font-semibold tracking-normal">{plan.name}</h3>
        <span className="text-sm text-muted">Pay in {planPaymentCount(plan)}</span>
      </div>
      <ol>
        {rows.map((row, index) => (
          <li
            key={row.label}
            className={cn(
              "flex items-center gap-3 border-t border-line px-4 py-4 sm:px-5",
              row.first && "bg-yellow/5",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "inline-flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
                row.first ? "bg-yellow text-on-yellow" : "bg-surface-2",
              )}
            >
              {index + 1}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{row.label}</p>
              <p className={cn("text-sm", row.first ? "text-yellow" : "text-muted")}>{row.detail}</p>
            </div>
            <p className="shrink-0 font-semibold">{formatEgpFromPiastres(row.amount)}</p>
          </li>
        ))}
      </ol>
      <div className="flex items-center justify-between gap-3 border-t border-line bg-surface-2 px-4 py-3 sm:px-5">
        <span className="text-sm text-muted">{totalLabel(trip.priceUnit)}</span>
        <span className="font-semibold">{formatEgpFromPiastres(planTotal(plan))}</span>
      </div>
    </div>
  );
}

export function PaymentSection({ trip }: { trip: Trip }) {
  const offer = payInFullOffer(trip);
  const plans = trip.paymentOptions.deposit ? trip.plans : [];
  const lateFee = plans.length > 0 ? lateFeeText(trip.lateFee) : null;
  const sibling = siblingDiscountText(trip.discounts, trip.paymentOptions.payInFull);
  const both = trip.paymentOptions.payInFull && plans.length > 0;

  return (
    <Section id="payment">
      <p className="text-muted">
        {both
          ? "Pay in full, or pay a deposit and then installments. Every amount below has fees included."
          : plans.length > 0
            ? "Pay a deposit to book your seat, then installments. Every amount below has fees included."
            : "Pay in full by card when you book. Fees included."}
      </p>

      <div className="mt-6 flex flex-col gap-4">
        {trip.paymentOptions.payInFull ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-surface-1 px-4 py-4 sm:px-5">
            <div className="min-w-0">
              <h3 className="font-sans text-base font-semibold tracking-normal">Pay in full</h3>
              <p className="text-sm text-muted">One payment when you book</p>
            </div>
            <div className="text-right">
              {offer ? (
                <>
                  <p className="flex flex-wrap items-baseline justify-end gap-x-2">
                    <s className="text-sm text-muted">{formatEgpFromPiastres(trip.price)}</s>
                    <span className="font-semibold">{formatEgpFromPiastres(offer.price)}</span>
                  </p>
                  <p className="text-sm font-semibold text-success">Save {formatEgpFromPiastres(offer.saving)}</p>
                </>
              ) : (
                <p className="font-semibold">{formatEgpFromPiastres(trip.price)}</p>
              )}
            </div>
          </div>
        ) : null}

        {plans.map((plan) => (
          <PlanTable key={plan.id} plan={plan} trip={trip} />
        ))}

        {lateFee ? (
          <p className="flex gap-3 rounded-card border border-yellow/30 bg-yellow/5 px-4 py-3 text-sm sm:px-5">
            <Clock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-yellow" />
            <span>
              <strong className="font-semibold">Late fee:</strong> {lateFee} We remind you before each due date.
            </span>
          </p>
        ) : null}

        {sibling ? (
          <p className="flex gap-3 rounded-card border border-line px-4 py-3 text-sm sm:px-5">
            <Users aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-yellow" />
            <span>{sibling}</span>
          </p>
        ) : null}
      </div>
    </Section>
  );
}

export function CancellationSection({ trip }: { trip: Trip }) {
  const rows = refundRows(trip.cancellationTiers, trip.startDate);
  return (
    <Section id="cancellation">
      {rows.length === 0 ? (
        <Empty>Ask a planner about cancelling before you book.</Empty>
      ) : (
        <ul className="overflow-hidden rounded-card border border-line">
          {rows.map((row, index) => (
            <li
              key={row.when}
              className={cn(
                "flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-4 sm:px-5",
                index > 0 && "border-t border-line",
              )}
            >
              <div className="min-w-0">
                <p>{row.when}</p>
                <p className="text-sm text-muted">{row.hint}</p>
              </div>
              <p className={cn("font-semibold", row.refundPercent <= 0 && "text-error")}>{row.refund}</p>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-sm text-muted">
        Refunds are a share of what you paid. Request a cancellation from My trips and we confirm the refund.
      </p>
    </Section>
  );
}

export function ImportantInfoSection({ trip }: { trip: Trip }) {
  return (
    <Section id="important-info">
      {trip.importantInfo.length === 0 ? (
        <Empty>Nothing extra to know yet.</Empty>
      ) : (
        <BulletList items={trip.importantInfo} tone="dot" />
      )}
      {trip.documents.required ? (
        <p className="mt-4 text-sm text-muted">
          Every traveller uploads a National ID or passport from their account
          {trip.documents.deadline ? ` by ${formatCairoDate(trip.documents.deadline)}` : ""}.
        </p>
      ) : null}
    </Section>
  );
}

export function IncludedSection({ trip }: { trip: Trip }) {
  return (
    <Section id="included">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <div className="min-w-0">
          <h3 className="font-sans text-sm font-semibold tracking-wider text-muted uppercase">Included</h3>
          <div className="mt-4">
            {trip.included.length === 0 ? <Empty>To be confirmed.</Empty> : <BulletList items={trip.included} tone="check" />}
          </div>
        </div>
        <div className="min-w-0">
          <h3 className="font-sans text-sm font-semibold tracking-wider text-muted uppercase">Not included</h3>
          <div className="mt-4">
            <BulletList
              items={[
                ...trip.notIncluded,
                ...trip.addons.map((addon) => `${addon.name} (optional add-on, ${formatEgpFromPiastres(addon.price)})`),
              ]}
              tone="minus"
            />
          </div>
        </div>
      </div>
    </Section>
  );
}

const updateDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "Africa/Cairo" });

export function UpdatesSection({ trip }: { trip: Trip }) {
  // Sort by the instant, not the string: timestamps may carry different UTC offsets.
  const updates = [...trip.updates].sort((a, b) => Date.parse(b.postedAt) - Date.parse(a.postedAt));
  return (
    <Section id="updates">
      {updates.length === 0 ? (
        <Empty>No updates yet. News from the trip team will show up here.</Empty>
      ) : (
        <ol className="flex flex-col gap-3">
          {updates.map((update) => (
            <li
              key={update.id}
              className="grid grid-cols-1 gap-1 rounded-card border border-line bg-surface-1 p-5 sm:grid-cols-[7rem_1fr] sm:gap-6"
            >
              <time dateTime={update.postedAt} className="text-sm text-muted">
                {updateDate.format(new Date(update.postedAt))}
              </time>
              <div className="min-w-0">
                <h3 className="font-sans text-base font-semibold tracking-normal">{update.title}</h3>
                <p className="mt-1 text-muted">{update.body}</p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </Section>
  );
}
