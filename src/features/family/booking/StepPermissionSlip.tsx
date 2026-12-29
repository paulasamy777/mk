"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, Hourglass } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { api, getErrorMessage, queryKeys } from "@/lib/api";
import { formatCairoDateTime } from "@/lib/format";
import { guardianSchema, signatureNameSchema } from "@/lib/validation/booking";
import { useBookingDraftStore } from "@/stores/bookingDraftStore";
import type { Account, Booking, Trip, TermsFile } from "@/types";
import { CheckCard } from "../forms/CheckCard";
import { FormAlert } from "../forms/FormAlert";
import { apiFieldErrors, hasFieldErrors, zodFieldErrors, type FieldErrors } from "../forms/fieldErrors";
import { ContinueButton } from "./ContinueButton";
import { ShareLinkButton } from "./ShareLinkButton";
import { agencyTerms, schoolTerms, type SlipTerms } from "./slipTerms";

/** "Sat 20 Dec 2026" in Cairo time: the date the signature is made. */
function todayInCairo(): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Cairo",
  }).format(new Date());
}

function TermsText({ terms }: { terms: SlipTerms }) {
  return (
    <>
      <p className="text-xs font-semibold tracking-[0.2em] text-muted uppercase">{terms.heading}</p>
      <ol className="mt-3 list-decimal space-y-1.5 ps-5 text-sm">
        {terms.clauses.map((clause) => (
          <li key={clause}>{clause}</li>
        ))}
      </ol>
    </>
  );
}

interface TermsBlockProps {
  index: number;
  terms: SlipTerms;
  /** The PDF that staff uploaded. */
  file: TermsFile | null;
  ticked: boolean;
  name: string;
  date: string;
  errors: FieldErrors;
  onTick: (value: boolean) => void;
  onName: (value: string) => void;
}

function TermsBlock({ index, terms, file, ticked, name, date, errors, onTick, onName }: TermsBlockProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex min-w-0 flex-col gap-4 rounded-card border border-line bg-surface-2 p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="font-sans text-base font-semibold tracking-normal break-words">
          {index} · {terms.title}
        </h3>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="text-sm font-semibold text-yellow underline-offset-4 hover:underline"
        >
          Open full text<span className="sr-only">: {terms.title}</span>
        </button>
      </div>
      {file ? (
        <a
          href={file.url}
          target="_blank"
          rel="noopener"
          className="inline-flex min-h-11 items-center self-start text-sm font-semibold text-yellow underline-offset-4 hover:underline"
        >
          Read the complete terms (PDF, version {file.version})
          <span className="sr-only">: {terms.title}, opens in a new tab</span>
        </a>
      ) : null}
      <div className="max-h-36 overflow-y-auto rounded-xl bg-ink p-4" tabIndex={0} aria-label={terms.title}>
        <TermsText terms={terms} />
      </div>
      <CheckCard label={terms.agreement} checked={ticked} onChange={onTick} error={errors[`${terms.key}.tick`]} />
      {errors[`${terms.key}.tick`] ? <p className="-mt-2 text-sm text-error">{errors[`${terms.key}.tick`]}</p> : null}
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_12rem]">
        <Input
          label="Type your full name to sign"
          placeholder="Full name"
          autoComplete="name"
          value={name}
          onChange={(event) => onName(event.target.value)}
          error={errors[`${terms.key}.name`]}
        />
        <Input label="Date" value={date} readOnly tabIndex={-1} />
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title={terms.title}>
        <TermsText terms={terms} />
      </Modal>
    </div>
  );
}

function SignedBlock({
  index,
  title,
  name,
  signedAt,
}: {
  index: number;
  title: string;
  name: string;
  signedAt: string | null;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-card border border-success/30 bg-success/5 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-sans text-base font-semibold tracking-normal break-words">
          {index} · {title}
        </h3>
        <Badge tone="success">
          <Check aria-hidden="true" className="size-3" />
          Signed
        </Badge>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <p className="min-w-0 flex-1 border-b border-muted pb-1 font-display text-2xl font-bold break-words italic sm:text-3xl">
          {name}
        </p>
        {signedAt ? <p className="text-sm text-muted">{formatCairoDateTime(signedAt)}</p> : null}
      </div>
    </div>
  );
}

interface StepPermissionSlipProps {
  trip: Trip;
  booking: Booking;
  account: Account | null;
  onContinue: () => void;
}

/**
 * WEB-53, WEB-54 step 3: read the agency and school terms, tick both, type the full name.
 * Trips with "Require parent/guardian permission" also collect the guardian's name and WhatsApp;
 * the booking then shows "Pending permission" and Pay stays blocked until the guardian signs.
 */
export function StepPermissionSlip({ trip, booking, account, onContinue }: StepPermissionSlipProps) {
  const queryClient = useQueryClient();
  const slip = useBookingDraftStore((s) => s.slip);
  const setSlip = useBookingDraftStore((s) => s.setSlip);
  const [schoolName, setSchoolName] = useState(slip.signatureName);
  const [guardian, setGuardian] = useState(slip.guardian ?? { name: "", whatsapp: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const date = todayInCairo();

  const termsList = [
    agencyTerms(),
    ...(trip.visibility === "school" && trip.school ? [schoolTerms(trip.school.name)] : []),
  ];

  const sign = useMutation({
    mutationFn: (input: { fullName: string; guardian: { name: string; whatsapp: string } | null }) =>
      api.bookings.signSlip(booking.id, input),
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.me.trip(updated.id), updated);
      void queryClient.invalidateQueries({ queryKey: queryKeys.me.trips });
    },
    onError: (error) => setErrors(apiFieldErrors(error)),
  });

  const permission = booking.permission;

  if (permission.status !== "awaiting_booker") {
    const pending = permission.status === "awaiting_guardian";
    return (
      <div className="flex flex-col gap-4">
        {termsList.map((terms, i) => (
          <SignedBlock
            key={terms.key}
            index={i + 1}
            title={terms.title}
            name={permission.signedByName ?? ""}
            signedAt={permission.signedAt}
          />
        ))}
        {pending && permission.guardian ? (
          <div className="flex flex-col gap-3 rounded-card border border-yellow/60 bg-yellow/10 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-sans text-base font-semibold tracking-normal">Parent or guardian</h3>
              <Badge tone="yellow">
                <Hourglass aria-hidden="true" className="size-3" />
                Pending permission
              </Badge>
            </div>
            <p className="text-sm">
              We sent <span className="font-semibold">{permission.guardian.name}</span> a WhatsApp link to sign. You can
              pay once they sign.
            </p>
            {permission.guardianShareUrl ? (
              <div>
                <ShareLinkButton path={permission.guardianShareUrl} />
              </div>
            ) : null}
          </div>
        ) : null}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onContinue();
          }}
        >
          <ContinueButton label="Continue to review" />
        </form>
      </div>
    );
  }

  const ticks = { agency: slip.agencyTermsAccepted, school: slip.schoolTermsAccepted };
  const names = { agency: slip.signatureName, school: schoolName };

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: FieldErrors = {};
    for (const terms of termsList) {
      if (!ticks[terms.key]) next[`${terms.key}.tick`] = "Tick to agree.";
      const parsed = signatureNameSchema.safeParse(names[terms.key]);
      if (!parsed.success) next[`${terms.key}.name`] = parsed.error.issues[0]?.message ?? "Type your full name.";
    }
    if (termsList.length > 1 && !next["agency.name"] && !next["school.name"]) {
      if (names.agency.trim().toLowerCase() !== names.school.trim().toLowerCase()) {
        next["school.name"] = "Type the same full name on both.";
      }
    }
    let guardianInput: { name: string; whatsapp: string } | null = null;
    if (trip.requireGuardian) {
      const parsed = guardianSchema(account?.phone ?? null).safeParse(guardian);
      if (parsed.success) guardianInput = parsed.data;
      else for (const [key, message] of Object.entries(zodFieldErrors(parsed.error))) next[`guardian.${key}`] = message;
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setSlip({ guardian: guardianInput });
    sign.mutate({ fullName: names.agency.trim(), guardian: guardianInput });
  }

  const allTicked = termsList.every((terms) => ticks[terms.key]);
  const formError = sign.isError && !hasFieldErrors(sign.error) ? getErrorMessage(sign.error) : null;

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      <p>{termsList.length > 1 ? "Read and sign both." : "Read and sign."}</p>
      {formError ? <FormAlert>{formError}</FormAlert> : null}
      {termsList.map((terms, i) => (
        <TermsBlock
          key={terms.key}
          index={i + 1}
          terms={terms}
          file={trip.terms[terms.key]}
          ticked={ticks[terms.key]}
          name={names[terms.key]}
          date={date}
          errors={errors}
          onTick={(value) =>
            setSlip(terms.key === "agency" ? { agencyTermsAccepted: value } : { schoolTermsAccepted: value })
          }
          onName={(value) => (terms.key === "agency" ? setSlip({ signatureName: value }) : setSchoolName(value))}
        />
      ))}

      {trip.requireGuardian ? (
        <fieldset className="flex min-w-0 flex-col gap-4 rounded-card border border-line bg-surface-2 p-4 sm:p-5">
          <legend className="sr-only">Parent or guardian</legend>
          <div>
            <h3 className="font-sans text-base font-semibold tracking-normal">Parent or guardian</h3>
            <p className="mt-1 text-sm text-muted">
              This trip needs a parent or guardian to sign too. We&apos;ll send them a link on WhatsApp.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Guardian's full name"
              autoComplete="off"
              value={guardian.name}
              onChange={(event) => setGuardian((g) => ({ ...g, name: event.target.value }))}
              error={errors["guardian.name"]}
            />
            <Input
              label="Guardian's WhatsApp"
              type="tel"
              inputMode="tel"
              placeholder="01xxxxxxxxx"
              value={guardian.whatsapp}
              onChange={(event) => setGuardian((g) => ({ ...g, whatsapp: event.target.value }))}
              error={errors["guardian.whatsapp"]}
              hint="Not the number on your account"
            />
          </div>
        </fieldset>
      ) : null}

      <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-end">
        {!allTicked ? (
          <p className="text-center text-sm text-muted">
            {termsList.length > 1 ? "Sign both to continue" : "Sign to continue"}
          </p>
        ) : null}
        <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={sign.isPending}>
          {sign.isPending ? "Signing…" : "Sign and continue"}
        </Button>
      </div>
    </form>
  );
}
