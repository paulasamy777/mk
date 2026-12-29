"use client";

import type { ReactNode } from "react";
import type { Destination } from "@/types";
import { BudgetStep } from "./BudgetStep";
import { DetailsStep } from "./DetailsStep";
import { EstimateBar, EstimatePanel } from "./EstimatePanel";
import { GroupStep } from "./GroupStep";
import {
  allDestinations,
  PLAN_STEPS,
  stepSummary,
  type MonthOption,
} from "./plan";
import { usePlanStore, type PlanStep } from "./planStore";
import { SchoolStep } from "./SchoolStep";
import { StepCard, type StepStatus } from "./StepCard";
import { useEstimateRules } from "./useEstimate";
import { WhereWhenStep } from "./WhereWhenStep";

interface PlanTripProps {
  destinations: Destination[];
  months: MonthOption[];
}

/**
 * Plan a Trip (WEB-100..105): five steps as an accordion with a live estimate beside it.
 */
export function PlanTrip({ destinations: onTheSite, months }: PlanTripProps) {
  const estimates = useEstimateRules();
  const destinations = allDestinations(onTheSite, estimates.data?.rules ?? []);
  const step = usePlanStore((s) => s.step);
  const furthest = usePlanStore((s) => s.furthest);
  const draft = usePlanStore((s) => s.draft);
  const goTo = usePlanStore((s) => s.goTo);

  const bodies: Record<PlanStep, ReactNode> = {
    1: <SchoolStep />,
    2: <WhereWhenStep destinations={destinations} months={months} />,
    3: <GroupStep />,
    4: <BudgetStep />,
    5: <DetailsStep destinations={destinations} months={months} />,
  };

  const statusOf = (n: PlanStep): StepStatus => {
    if (n === step) return "current";
    if (n <= furthest) return "done";
    return "todo";
  };

  return (
    <>
      <div className="grid min-w-0 grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-10 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <ol className="flex min-w-0 flex-col gap-3">
          {PLAN_STEPS.map(({ step: n, title }) => (
            <li key={n} className="min-w-0">
              <StepCard
                number={n}
                title={title}
                status={statusOf(n)}
                summary={stepSummary(n, draft, destinations, months)}
                onEdit={() => goTo(n)}
              >
                {bodies[n]}
              </StepCard>
            </li>
          ))}
        </ol>
        <div className="hidden lg:block">
          <div className="sticky top-28">
            <EstimatePanel destinations={destinations} months={months} />
          </div>
        </div>
      </div>
      <EstimateBar destinations={destinations} months={months} />
    </>
  );
}
