"use client";

import { Check } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { formatEgpFromPiastres } from "@/lib/format";
import { SOMEWHERE_ELSE } from "@/types";
import {
  budgetGroupTotalHint,
  budgetStepSchema,
  validate,
  type FieldErrors,
} from "./plan";
import { usePlanStore } from "./planStore";
import { StepActions } from "./StepCard";
import { useEstimateRules } from "./useEstimate";

/** Step 4: budget and extras (WEB-100). Picking an extra updates the live estimate straight away. */
export function BudgetStep() {
  const draft = usePlanStore((s) => s.draft);
  const update = usePlanStore((s) => s.update);
  const toggleExtra = usePlanStore((s) => s.toggleExtra);
  const next = usePlanStore((s) => s.next);
  const back = usePlanStore((s) => s.back);
  const rules = useEstimateRules();
  const [errors, setErrors] = useState<FieldErrors>({});
  const extras = rules.data?.extras ?? [];

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const found = validate(budgetStepSchema, draft);
    setErrors(found);
    if (Object.keys(found).length === 0) next();
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-8">
      <Input
        label="Budget per student, in EGP (optional)"
        name="budgetPerStudent"
        inputMode="numeric"
        autoComplete="off"
        placeholder="EGP"
        value={draft.budgetPerStudent}
        onChange={(e) =>
          update({ budgetPerStudent: e.target.value.replace(/[^\d]/g, "") })
        }
        error={errors.budgetPerStudent}
        hint={
          budgetGroupTotalHint(draft) ??
          "Per student, in Egyptian pounds. It helps the planner shape the quote."
        }
        className="max-w-sm"
      />

      <fieldset className="min-w-0">
        <legend className="text-lg font-semibold">Extras (optional)</legend>
        {draft.destinationId === SOMEWHERE_ELSE ? (
          <p className="mt-3 text-muted">
            Tell us the extras you&apos;d like in your notes on the next step.
          </p>
        ) : rules.isPending ? (
          <div className="mt-3 flex flex-col gap-3">
            <Skeleton className="h-6 w-56" />
            <Skeleton className="h-6 w-48" />
          </div>
        ) : rules.isError ? (
          <div
            role="alert"
            className="mt-3 flex flex-wrap items-center gap-3 text-muted"
          >
            <span>We couldn&apos;t load the extras right now.</span>
            <button
              type="button"
              onClick={() => void rules.refetch()}
              className="font-semibold text-yellow hover:underline"
            >
              Try again
            </button>
          </div>
        ) : extras.length === 0 ? (
          <p className="mt-3 text-muted">
            No extras listed yet. Add any wishes in your notes.
          </p>
        ) : (
          <ul className="mt-3 flex flex-col gap-1">
            {extras.map((extra) => {
              const checked = draft.extraIds.includes(extra.id);
              return (
                <li key={extra.id}>
                  <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg py-1 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-yellow">
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={checked}
                      onChange={() => toggleExtra(extra.id)}
                    />
                    <span
                      aria-hidden="true"
                      className={cn(
                        "inline-flex size-5 shrink-0 items-center justify-center rounded-md border-2",
                        checked
                          ? "border-yellow bg-yellow text-on-yellow"
                          : "border-muted",
                      )}
                    >
                      {checked ? <Check className="size-3.5" /> : null}
                    </span>
                    <span className="min-w-0 flex-1">
                      {extra.name}
                      <span className="ms-2 text-sm text-muted">
                        +{formatEgpFromPiastres(extra.perStudent)} per student
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        )}
      </fieldset>

      <StepActions onBack={back} />
    </form>
  );
}
