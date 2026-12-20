"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Input, Select } from "@/components/ui/Input";
import { travellerErrors } from "@/lib/validation/booking";
import type { TravellerDraft } from "@/stores/bookingDraftStore";
import type { SchoolRef } from "@/types";
import { ChoiceGroup } from "../forms/ChoiceGroup";
import { FormAlert } from "../forms/FormAlert";
import type { FieldErrors } from "../forms/fieldErrors";
import { ContinueButton } from "./ContinueButton";

const GRADES = Array.from({ length: 12 }, (_, i) => `Grade ${i + 1}`);

const ID_TYPES = [
  { value: "national_id", label: "National ID" },
  { value: "passport", label: "Passport" },
] as const;

function newDraftId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `t-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function blankTraveller(school: SchoolRef | null, email = ""): TravellerDraft {
  return {
    draftId: newDraftId(),
    fullName: "",
    dateOfBirth: "",
    gender: "",
    nationality: "Egyptian",
    idType: "national_id",
    idNumber: "",
    email,
    school,
    grade: null,
  };
}

interface StepWhoIsGoingProps {
  initial: TravellerDraft[];
  /** School trips: filled from the school code or the trip's school (WEB-50). null on open trips. */
  school: SchoolRef | null;
  schoolTrip: boolean;
  accountEmail: string;
  /** Errors from POST /bookings, keyed `<draftId>.<field>` (WEB-51 duplicate traveller). */
  serverErrors: FieldErrors;
  serverMessage: string | null;
  onContinue: (travellers: TravellerDraft[]) => void;
}

/** WEB-50 step 1: who is going, with add-another-traveller for siblings. */
export function StepWhoIsGoing({
  initial,
  school,
  schoolTrip,
  accountEmail,
  serverErrors,
  serverMessage,
  onContinue,
}: StepWhoIsGoingProps) {
  const [travellers, setTravellers] = useState<TravellerDraft[]>(() =>
    initial.length > 0
      ? initial.map((t) => ({ ...t, school: schoolTrip ? school : null }))
      : [blankTraveller(schoolTrip ? school : null, accountEmail)],
  );
  const [errors, setErrors] = useState<FieldErrors>(serverErrors);

  function update(draftId: string, patch: Partial<TravellerDraft>) {
    setTravellers((list) => list.map((t) => (t.draftId === draftId ? { ...t, ...patch } : t)));
    const keys = Object.keys(patch).map((key) => `${draftId}.${key}`);
    if (keys.some((key) => errors[key])) {
      setErrors((current) => {
        const next = { ...current };
        for (const key of keys) delete next[key];
        return next;
      });
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: FieldErrors = {};
    const seenIds = new Set<string>();
    for (const traveller of travellers) {
      const found = travellerErrors(traveller, schoolTrip);
      for (const [field, message] of Object.entries(found)) nextErrors[`${traveller.draftId}.${field}`] = message;
      // The same ID twice in one booking is the same person (WEB-51).
      const id = traveller.idNumber.replace(/\s/g, "");
      if (!found.idNumber && seenIds.has(id))
        nextErrors[`${traveller.draftId}.idNumber`] = "This ID is already on this booking.";
      seenIds.add(id);
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onContinue(
      travellers.map((t) => ({
        ...t,
        idNumber: t.idNumber.replace(/\s/g, ""),
        fullName: t.fullName.trim(),
        email: t.email.trim(),
        nationality: t.nationality.trim(),
      })),
    );
  }

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
      {serverMessage ? <FormAlert>{serverMessage}</FormAlert> : null}
      {travellers.map((traveller, index) => {
        const e = (field: string) => errors[`${traveller.draftId}.${field}`];
        const who = travellers.length > 1 ? `Traveller ${index + 1}` : null;
        return (
          <fieldset key={traveller.draftId} className="flex min-w-0 flex-col gap-4">
            {who ? (
              <div className="flex items-center justify-between gap-3 border-t border-line pt-5 first:border-t-0 first:pt-0">
                <legend className="font-semibold">{who}</legend>
                {index > 0 ? (
                  <button
                    type="button"
                    onClick={() => setTravellers((list) => list.filter((t) => t.draftId !== traveller.draftId))}
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm text-muted hover:bg-surface-2 hover:text-text"
                  >
                    <Trash2 aria-hidden="true" className="size-4" />
                    Remove<span className="sr-only"> {who}</span>
                  </button>
                ) : null}
              </div>
            ) : (
              <legend className="sr-only">Traveller</legend>
            )}
            <Input
              label={schoolTrip ? "Student's full name, as on the ID" : "Full name, as on the ID"}
              autoComplete="off"
              value={traveller.fullName}
              onChange={(ev) => update(traveller.draftId, { fullName: ev.target.value })}
              error={e("fullName")}
            />
            {schoolTrip ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="School" value={traveller.school?.name ?? ""} readOnly error={e("school")} />
                <Select
                  label="Grade"
                  value={traveller.grade ?? ""}
                  onChange={(ev) => update(traveller.draftId, { grade: ev.target.value || null })}
                  error={e("grade")}
                >
                  <option value="">Choose</option>
                  {GRADES.map((grade) => (
                    <option key={grade} value={grade}>
                      {grade}
                    </option>
                  ))}
                </Select>
              </div>
            ) : null}
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Date of birth"
                type="date"
                value={traveller.dateOfBirth}
                onChange={(ev) => update(traveller.draftId, { dateOfBirth: ev.target.value })}
                error={e("dateOfBirth")}
              />
              <Select
                label="Gender"
                value={traveller.gender}
                onChange={(ev) => update(traveller.draftId, { gender: ev.target.value as TravellerDraft["gender"] })}
                error={e("gender")}
              >
                <option value="">Choose</option>
                <option value="female">Female</option>
                <option value="male">Male</option>
              </Select>
            </div>
            <Input
              label="Nationality"
              value={traveller.nationality}
              onChange={(ev) => update(traveller.draftId, { nationality: ev.target.value })}
              error={e("nationality")}
            />
            <ChoiceGroup
              legend="ID type"
              name={`idType-${traveller.draftId}`}
              choices={ID_TYPES}
              value={traveller.idType}
              onChange={(idType) => update(traveller.draftId, { idType })}
              error={e("idType")}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label={traveller.idType === "passport" ? "Passport number" : "National ID number"}
                inputMode={traveller.idType === "passport" ? "text" : "numeric"}
                autoComplete="off"
                value={traveller.idNumber}
                onChange={(ev) => update(traveller.draftId, { idNumber: ev.target.value })}
                error={e("idNumber")}
              />
              <Input
                label="Email"
                type="email"
                autoComplete="email"
                value={traveller.email}
                onChange={(ev) => update(traveller.draftId, { email: ev.target.value })}
                error={e("email")}
              />
            </div>
          </fieldset>
        );
      })}

      <div>
        <button
          type="button"
          // Siblings start with an empty email: the booker's address is only a default for the first traveller.
          onClick={() => setTravellers((list) => [...list, blankTraveller(schoolTrip ? school : null)])}
          className="inline-flex items-center gap-1.5 font-semibold text-yellow underline-offset-4 hover:underline"
        >
          <Plus aria-hidden="true" className="size-4" />
          Add another traveller
        </button>
      </div>

      <ContinueButton />
    </form>
  );
}
