"use client";

import { useState, type FormEvent } from "react";
import { Input, Textarea } from "@/components/ui/Input";
import { FEES_INCLUDED_LABEL, formatEgpFromPiastres } from "@/lib/format";
import { emergencyContactSchema, healthSchema } from "@/lib/validation/booking";
import type { Account, EmergencyContact, PaymentOption, Trip, TravellerHealth } from "@/types";
import { CheckCard } from "../forms/CheckCard";
import { ChoiceGroup } from "../forms/ChoiceGroup";
import { FormAlert } from "../forms/FormAlert";
import { zodFieldErrors, type FieldErrors } from "../forms/fieldErrors";
import { ContinueButton } from "./ContinueButton";
import { enabledOptions, fullDiscount, unitLabel } from "./pricing";

const FOOD = ["None", "Vegetarian", "No pork"] as const;
const OTHER = "other";

type YesNo = "no" | "yes";

export interface StepHealthValues {
  health: TravellerHealth;
  emergencyContact: EmergencyContact;
  addonIds: string[];
  paymentOption: PaymentOption;
  planId: string | null;
}

interface StepHealthProps {
  trip: Trip;
  account: Account | null;
  initial: Omit<StepHealthValues, "paymentOption"> & { paymentOption: PaymentOption | null };
  pending: boolean;
  serverErrors: FieldErrors;
  serverMessage: string | null;
  /** Keeps the booking summary in step with the add-ons and the payment option. */
  onChoice: (choice: Pick<StepHealthValues, "addonIds" | "paymentOption" | "planId">) => void;
  onSubmit: (values: StepHealthValues) => void;
}

/**
 * WEB-52 step 2: medical, food needs and special requests as quick choices with defaults,
 * emergency contact name and mobile. Add-ons and the payment option are picked here too,
 * because POST /bookings needs them and runs when this step is done.
 */
export function StepHealth({
  trip,
  account,
  initial,
  pending,
  serverErrors,
  serverMessage,
  onChoice,
  onSubmit,
}: StepHealthProps) {
  const [medical, setMedical] = useState<YesNo>(initial.health.medical === "None" ? "no" : "yes");
  const [medicalText, setMedicalText] = useState(initial.health.medical === "None" ? "" : initial.health.medical);
  const knownFood = (FOOD as readonly string[]).includes(initial.health.dietary);
  const [food, setFood] = useState<string>(knownFood ? initial.health.dietary : OTHER);
  const [foodText, setFoodText] = useState(knownFood ? "" : initial.health.dietary);
  const [requests, setRequests] = useState<YesNo>(initial.health.specialRequests ? "yes" : "no");
  const [requestsText, setRequestsText] = useState(initial.health.specialRequests);

  const me = account ? { name: `${account.firstName} ${account.lastName}`.trim(), mobile: account.phone } : null;
  const startsWithMe = !initial.emergencyContact.name || (me !== null && initial.emergencyContact.mobile === me.mobile);
  const [contactChoice, setContactChoice] = useState<"me" | "other">(me && startsWithMe ? "me" : "other");
  const [contact, setContact] = useState<EmergencyContact>(
    startsWithMe ? { name: "", mobile: "" } : initial.emergencyContact,
  );

  const options = enabledOptions(trip);
  const [addonIds, setAddonIds] = useState<string[]>(initial.addonIds);
  const [paymentOption, setPaymentOption] = useState<PaymentOption>(
    initial.paymentOption && options.includes(initial.paymentOption) ? initial.paymentOption : (options[0] ?? "full"),
  );
  const [planId, setPlanId] = useState<string | null>(initial.planId ?? trip.plans[0]?.id ?? null);
  const [errors, setErrors] = useState<FieldErrors>(serverErrors);

  function choose(change: Partial<Pick<StepHealthValues, "addonIds" | "paymentOption" | "planId">>) {
    const choice = { addonIds, paymentOption, planId, ...change };
    setAddonIds(choice.addonIds);
    setPaymentOption(choice.paymentOption);
    setPlanId(choice.planId);
    onChoice(choice);
  }

  /** Clears one field's error as soon as the family changes it. */
  function clear(key: string) {
    if (!errors[key]) return;
    setErrors((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const health = healthSchema.safeParse({
      medical: medical === "no" ? "None" : medicalText,
      dietary: food === OTHER ? foodText : food,
      specialRequests: requests === "no" ? "" : requestsText,
    });
    const chosenContact = contactChoice === "me" && me ? me : contact;
    const emergency = emergencyContactSchema.safeParse(chosenContact);
    const next: FieldErrors = {};
    if (!health.success) Object.assign(next, zodFieldErrors(health.error));
    if (!emergency.success) {
      for (const [key, message] of Object.entries(zodFieldErrors(emergency.error)))
        next[`emergencyContact.${key}`] = message;
    }
    if (requests === "yes" && !requestsText.trim()) next.specialRequests = "Tell us what you need.";
    if (food === OTHER && !foodText.trim()) next.dietary = "Tell us the food needs.";
    setErrors(next);
    if (!health.success || !emergency.success || Object.keys(next).length > 0) return;
    onSubmit({
      health: health.data,
      emergencyContact: emergency.data,
      addonIds,
      paymentOption,
      planId: paymentOption === "deposit" ? planId : null,
    });
  }

  const unit = unitLabel(trip);
  const saving = fullDiscount(trip, false);

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-7">
      {serverMessage ? <FormAlert>{serverMessage}</FormAlert> : null}

      <div className="flex flex-col gap-3">
        <ChoiceGroup
          legend="Any medical conditions or allergies?"
          name="medical"
          layout="chips"
          choices={[
            { value: "no", label: "No" },
            { value: "yes", label: "Yes" },
          ]}
          value={medical}
          onChange={setMedical}
        />
        {medical === "yes" ? (
          <Textarea
            label="Tell us about it"
            rows={3}
            value={medicalText}
            onChange={(event) => {
              setMedicalText(event.target.value);
              clear("medical");
            }}
            error={errors.medical}
          />
        ) : null}
      </div>

      <div className="flex flex-col gap-3">
        <ChoiceGroup
          legend="Food needs"
          name="food"
          layout="chips"
          choices={[...FOOD.map((value) => ({ value, label: value })), { value: OTHER, label: "Something else" }]}
          value={food}
          onChange={setFood}
        />
        {food === OTHER ? (
          <Input
            label="Food needs"
            hideLabel
            placeholder="Tell us the food needs"
            value={foodText}
            onChange={(event) => {
              setFoodText(event.target.value);
              clear("dietary");
            }}
            error={errors.dietary}
          />
        ) : null}
      </div>

      <div className="flex flex-col gap-3">
        <ChoiceGroup
          legend="Special requests"
          name="requests"
          layout="chips"
          choices={[
            { value: "no", label: "None" },
            { value: "yes", label: "Add a request" },
          ]}
          value={requests}
          onChange={setRequests}
        />
        {requests === "yes" ? (
          <Textarea
            label="Your request"
            rows={3}
            value={requestsText}
            onChange={(event) => {
              setRequestsText(event.target.value);
              clear("specialRequests");
            }}
            error={errors.specialRequests}
          />
        ) : null}
      </div>

      <div className="flex flex-col gap-3">
        <ChoiceGroup
          legend="Emergency contact"
          hint="Who we call first if anything happens on the trip."
          name="emergency"
          choices={[
            ...(me ? [{ value: "me" as const, label: me.name, description: `${me.mobile} · you` }] : []),
            { value: "other" as const, label: "Someone else", description: "Add a name and number" },
          ]}
          value={contactChoice}
          onChange={setContactChoice}
        />
        {contactChoice === "other" ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Contact name"
              autoComplete="off"
              value={contact.name}
              onChange={(event) => {
                setContact((c) => ({ ...c, name: event.target.value }));
                clear("emergencyContact.name");
              }}
              error={errors["emergencyContact.name"]}
            />
            <Input
              label="Contact mobile"
              type="tel"
              inputMode="tel"
              placeholder="01xxxxxxxxx"
              value={contact.mobile}
              onChange={(event) => {
                setContact((c) => ({ ...c, mobile: event.target.value }));
                clear("emergencyContact.mobile");
              }}
              error={errors["emergencyContact.mobile"]}
            />
          </div>
        ) : errors["emergencyContact.mobile"] || errors["emergencyContact.name"] ? (
          <p className="text-sm text-error">{errors["emergencyContact.mobile"] ?? errors["emergencyContact.name"]}</p>
        ) : null}
      </div>

      {trip.addons.length > 0 ? (
        <fieldset className="flex min-w-0 flex-col gap-2">
          <legend className="mb-1.5 text-sm font-medium">Add-ons</legend>
          {trip.addons.map((addon) => (
            <CheckCard
              key={addon.id}
              label={addon.name}
              aside={`+ ${formatEgpFromPiastres(addon.price)}`}
              checked={addonIds.includes(addon.id)}
              onChange={(checked) =>
                choose({ addonIds: checked ? [...addonIds, addon.id] : addonIds.filter((id) => id !== addon.id) })
              }
            />
          ))}
        </fieldset>
      ) : null}

      {options.length > 1 || trip.plans.length > 1 ? (
        <div className="flex flex-col gap-3">
          <ChoiceGroup
            legend="How do you want to pay?"
            name="paymentOption"
            layout="stack"
            choices={options.map((option) =>
              option === "full"
                ? {
                    value: option,
                    label: "Pay in full",
                    description: `${formatEgpFromPiastres(trip.price - saving)} ${unit}${saving > 0 ? `, you save ${formatEgpFromPiastres(saving)}` : ""}`,
                  }
                : {
                    value: option,
                    label: "Deposit and installments",
                    description: `${formatEgpFromPiastres(trip.plans[0]?.deposit ?? 0)} deposit ${unit}, then installments`,
                  },
            )}
            value={paymentOption}
            onChange={(next) => choose({ paymentOption: next })}
          />
          {paymentOption === "deposit" && trip.plans.length > 1 ? (
            <ChoiceGroup
              legend="Payment plan"
              name="planId"
              layout="stack"
              choices={trip.plans.map((plan) => ({
                value: plan.id,
                label: plan.name,
                description: `${formatEgpFromPiastres(plan.deposit)} deposit ${unit}`,
              }))}
              value={planId}
              onChange={(next) => choose({ planId: next })}
            />
          ) : null}
          <p className="text-xs text-muted">{FEES_INCLUDED_LABEL}</p>
        </div>
      ) : null}

      <ContinueButton pending={pending} />
    </form>
  );
}
