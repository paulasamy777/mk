"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Input, Textarea } from "@/components/ui/Input";
import { api, getErrorMessage, isApiError } from "@/lib/api";
import { formatEgpRange } from "@/lib/format";
import type { Destination } from "@/types";
import {
  budgetStepSchema,
  buildPlanRequest,
  destinationLabel,
  detailsStepSchema,
  groupStepSchema,
  schoolStepSchema,
  whereWhenStepSchema,
  durationLabel,
  groupLabel,
  monthLabel,
  validate,
  type FieldErrors,
  type MonthOption,
} from "./plan";
import { keyForPayload } from "./idempotency";
import { usePlanStore, type PlanDraft, type PlanStep } from "./planStore";
import { StepActions } from "./StepCard";
import { useLiveEstimate } from "./useEstimate";

/** API field names (SRS 7.3 `fields`) mapped to the inputs on this step. */
const API_FIELD_MAP: Record<string, keyof PlanDraft> = {
  "contact.name": "contactName",
  "contact.role": "contactRole",
  "contact.email": "contactEmail",
  "contact.phone": "contactPhone",
  notes: "notes",
};

/**
 * Step 5: your details, a review of every answer, then submit (WEB-100, WEB-103).
 * Success goes to /plan-a-trip/sent, which says when to expect a reply (WEB-105).
 */
export function DetailsStep({
  destinations,
  months,
}: {
  destinations: Destination[];
  months: MonthOption[];
}) {
  const router = useRouter();
  const draft = usePlanStore((s) => s.draft);
  const update = usePlanStore((s) => s.update);
  const back = usePlanStore((s) => s.back);
  const goTo = usePlanStore((s) => s.goTo);
  const { estimate, extras } = useLiveEstimate();
  const [errors, setErrors] = useState<FieldErrors>({});
  // API field errors that have no input on this step: shown as one general message.
  const [unmappedError, setUnmappedError] = useState(false);

  const submitRequest = useMutation({
    mutationFn: () => {
      const payload = buildPlanRequest(draft);
      // Idempotency-Key for these answers; reused while they stay the same, even after leaving this step.
      const keyed = keyForPayload(usePlanStore.getState().submitKey, payload);
      usePlanStore.getState().setSubmitKey(keyed);
      return api.plan.submit(payload, { idempotencyKey: keyed.key });
    },
    onSuccess: ({ requestId }) => {
      // The sent page clears the draft once it shows, so the form never flashes back to step 1 first.
      router.push(`/plan-a-trip/sent?ref=${encodeURIComponent(requestId)}`);
    },
    onError: (error) => {
      if (!isApiError(error)) return;
      const mapped: FieldErrors = {};
      let unmapped = false;
      for (const [field, message] of Object.entries(error.fields)) {
        const key = API_FIELD_MAP[field];
        if (key) mapped[key] = message;
        else unmapped = true;
      }
      setErrors(mapped);
      setUnmappedError(unmapped);
    },
  });

  /** Updates one answer and clears its error, so a fixed field stops showing red straight away. */
  const change =
    (key: keyof PlanDraft) => (event: { target: { value: string } }) => {
      update({ [key]: event.target.value });
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    // Enter can still submit while the button is disabled, and the form stays on screen for a moment
    // after success while the sent page loads: never send the same request twice.
    if (submitRequest.isPending || submitRequest.isSuccess) return;
    // An earlier answer may have been edited after its step was finished: check every step,
    // and send the family back to the first one that needs fixing.
    const earlier: Array<[PlanStep, Parameters<typeof validate>[0]]> = [
      [1, schoolStepSchema],
      [2, whereWhenStepSchema],
      [3, groupStepSchema],
      [4, budgetStepSchema],
    ];
    const broken = earlier.find(
      ([, schema]) => Object.keys(validate(schema, draft)).length > 0,
    );
    if (broken) {
      goTo(broken[0]);
      return;
    }
    const found = validate(detailsStepSchema, draft);
    setErrors(found);
    setUnmappedError(false);
    if (Object.keys(found).length === 0) submitRequest.mutate();
  };

  const review: Array<{ label: string; value: string; step: PlanStep }> = [
    {
      label: "School",
      value: [draft.schoolName, draft.schoolArea]
        .filter((v) => v.trim())
        .join(", "),
      step: 1,
    },
    {
      label: "Trip",
      value: [
        destinationLabel(draft, destinations),
        monthLabel(draft.month, months),
        durationLabel(draft.days),
      ]
        .filter(Boolean)
        .join(" · "),
      step: 2,
    },
    {
      label: "Group",
      value: `${groupLabel(draft)}${draft.grade ? ` · ${draft.grade}` : ""}`,
      step: 3,
    },
    {
      label: "Budget",
      value: draft.budgetPerStudent
        ? `EGP ${Number(draft.budgetPerStudent).toLocaleString("en-US")} per student`
        : "Not set",
      step: 4,
    },
    {
      label: "Extras",
      value: extras.map((extra) => extra.name).join(", ") || "None",
      step: 4,
    },
    {
      label: "Estimate",
      value:
        estimate.kind === "estimate"
          ? `${formatEgpRange(estimate.low, estimate.high)} per student`
          : estimate.kind === "on_request"
            ? "Priced on request"
            : "A planner will price it",
      step: 2,
    },
  ];

  // Locked while sending and after success (until the sent page replaces this form).
  const pending = submitRequest.isPending || submitRequest.isSuccess;
  const generalError =
    submitRequest.isError && (unmappedError || Object.keys(errors).length === 0)
      ? getErrorMessage(submitRequest.error)
      : null;

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      {/* While sending, answers are locked so what was sent is what the family sees. */}
      <fieldset disabled={pending} className="contents">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Input
            label="Full name"
            name="name"
            autoComplete="name"
            value={draft.contactName}
            onChange={change("contactName")}
            error={errors.contactName}
          />
          <Input
            label="Your role"
            name="role"
            autoComplete="organization-title"
            placeholder="Teacher, coordinator, parent"
            value={draft.contactRole}
            onChange={change("contactRole")}
            error={errors.contactRole}
          />
          <Input
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            value={draft.contactEmail}
            onChange={change("contactEmail")}
            error={errors.contactEmail}
          />
          <Input
            label="Mobile (WhatsApp)"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="01xxxxxxxxx"
            value={draft.contactPhone}
            onChange={change("contactPhone")}
            error={errors.contactPhone}
          />
        </div>
        <Textarea
          label="Anything else? (optional)"
          name="notes"
          value={draft.notes}
          onChange={change("notes")}
          error={errors.notes}
          hint="Dates that don't work, special needs, ideas."
        />
      </fieldset>

      <section
        aria-labelledby="plan-review-title"
        className="mt-2 rounded-card border border-line bg-ink p-4 sm:p-5"
      >
        <h3
          id="plan-review-title"
          className="font-sans text-base font-semibold tracking-normal"
        >
          Check your request
        </h3>
        <dl className="mt-3 flex flex-col">
          {review.map((row) => (
            // Label above the value on phones, beside it from sm up; Edit sits inside the <dd>.
            <div
              key={row.label}
              className="grid grid-cols-1 gap-1 border-t border-line py-3 first:border-t-0 sm:grid-cols-[5rem_minmax(0,1fr)] sm:gap-3"
            >
              <dt className="text-sm text-muted sm:pt-0.5">{row.label}</dt>
              <dd className="flex min-w-0 items-start justify-between gap-3">
                <span className="min-w-0 break-words">{row.value || "—"}</span>
                {row.label !== "Estimate" ? (
                  <button
                    type="button"
                    onClick={() => goTo(row.step)}
                    disabled={pending}
                    className="shrink-0 text-sm text-muted hover:text-text disabled:opacity-50"
                    aria-label={`Edit ${row.label.toLowerCase()}`}
                  >
                    Edit
                  </button>
                ) : null}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {generalError ? (
        <p
          role="alert"
          className="rounded-card border border-error/30 bg-error/5 px-4 py-3 text-sm text-error"
        >
          {generalError}
        </p>
      ) : null}

      <StepActions
        onBack={pending ? undefined : back}
        continueLabel={
          submitRequest.isSuccess
            ? "Sent"
            : pending
              ? "Sending…"
              : "Send request"
        }
        pending={pending}
      />
    </form>
  );
}
