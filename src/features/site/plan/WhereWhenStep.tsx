"use client";

import { Check, Compass } from "lucide-react";
import Image from "next/image";
import { useState, type FormEvent } from "react";
import { Input } from "@/components/ui/Input";
import { isRemoteImage } from "@/features/site/catalog/catalog";
import { cn } from "@/lib/cn";
import type { Destination } from "@/types";
import { SOMEWHERE_ELSE } from "@/types";
import { ChoicePills } from "./fields";
import {
  DURATION_OPTIONS,
  validate,
  whereWhenStepSchema,
  type FieldErrors,
  type MonthOption,
} from "./plan";
import { usePlanStore } from "./planStore";
import { StepActions } from "./StepCard";

/**
 * Step 2: destination, month and length (25-Plan-a-Trip-Where-and-When.jpg).
 * "Somewhere else" opens a free-text place and its estimate reads "Priced on request" (WEB-102).
 */
export function WhereWhenStep({
  destinations,
  months,
}: {
  destinations: Destination[];
  months: MonthOption[];
}) {
  const draft = usePlanStore((s) => s.draft);
  const update = usePlanStore((s) => s.update);
  const next = usePlanStore((s) => s.next);
  const back = usePlanStore((s) => s.back);
  const [errors, setErrors] = useState<FieldErrors>({});

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const found = validate(whereWhenStepSchema, draft);
    setErrors(found);
    if (Object.keys(found).length === 0) next();
  };

  const tiles = [
    ...destinations.map((d) => ({ id: d.id, name: d.name, image: d.image })),
    { id: SOMEWHERE_ELSE, name: "Somewhere else", image: null },
  ];

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-8">
      <fieldset
        className="min-w-0"
        aria-describedby={
          errors.destinationId ? "destination-error" : undefined
        }
      >
        <legend className="text-lg font-semibold">Destination</legend>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {tiles.map((tile) => {
            const checked = draft.destinationId === tile.id;
            return (
              <label
                key={tile.id}
                className={cn(
                  "group relative flex min-w-0 cursor-pointer flex-col overflow-hidden rounded-xl border-2 bg-surface-2 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-yellow",
                  checked
                    ? "border-yellow"
                    : "border-transparent hover:border-line",
                )}
              >
                <input
                  type="radio"
                  name="destination"
                  className="sr-only"
                  checked={checked}
                  // Extras belong to a destination, so a new destination starts with none picked.
                  onChange={() =>
                    update({ destinationId: tile.id, extraIds: [] })
                  }
                />
                <span className="relative block aspect-[3/2] bg-surface-1">
                  {tile.image?.src ? (
                    <Image
                      src={tile.image.src}
                      alt=""
                      fill
                      unoptimized={isRemoteImage(tile.image.src)}
                      sizes="(min-width: 1024px) 140px, 45vw"
                      className="object-cover"
                    />
                  ) : (
                    <Compass
                      aria-hidden="true"
                      className="absolute inset-0 m-auto size-8 text-muted"
                    />
                  )}
                </span>
                <span className="flex min-h-14 items-center justify-between gap-2 px-3 py-2">
                  <span className="min-w-0 text-sm font-semibold xs:text-base">
                    {tile.name}
                  </span>
                  {checked ? (
                    <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-yellow text-on-yellow">
                      <Check aria-hidden="true" className="size-4" />
                    </span>
                  ) : null}
                </span>
              </label>
            );
          })}
        </div>
        {errors.destinationId ? (
          <p id="destination-error" className="mt-2 text-sm text-error">
            {errors.destinationId}
          </p>
        ) : null}
      </fieldset>

      {draft.destinationId === SOMEWHERE_ELSE ? (
        <Input
          label="Where would you like to go?"
          name="customDestination"
          value={draft.customDestination}
          onChange={(e) => update({ customDestination: e.target.value })}
          error={errors.customDestination}
          hint="We price places outside our list on request."
        />
      ) : null}

      <ChoicePills
        legend="Month"
        name="month"
        options={months}
        value={draft.month}
        onChange={(month) => update({ month })}
        error={errors.month}
      />

      <ChoicePills
        legend="How long"
        name="days"
        options={DURATION_OPTIONS}
        value={draft.days}
        onChange={(days) => update({ days })}
        error={errors.days}
      />

      <StepActions onBack={back} />
    </form>
  );
}
