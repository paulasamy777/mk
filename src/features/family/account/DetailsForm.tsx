"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { api, getErrorMessage, queryKeys } from "@/lib/api";
import { profileSchema } from "@/lib/validation/common";
import type { Account, Gender } from "@/types";
import { ChoiceGroup } from "../forms/ChoiceGroup";
import { FormAlert } from "../forms/FormAlert";
import {
  apiFieldErrors,
  hasFieldErrors,
  zodFieldErrors,
  type FieldErrors,
} from "../forms/fieldErrors";

const GENDERS = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
] as const satisfies ReadonlyArray<{ value: Gender; label: string }>;

/** WEB-43: the details from sign-up. */
export function DetailsForm({ account }: { account: Account }) {
  const queryClient = useQueryClient();
  const [values, setValues] = useState({
    firstName: account.firstName,
    lastName: account.lastName,
    email: account.email,
    phone: account.phone,
    instagram: account.instagram ?? "",
    gender: account.gender,
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const save = useMutation({
    mutationFn: api.me.save,
    onSuccess: (saved) => queryClient.setQueryData(queryKeys.me.account, saved),
    onError: (error) => setErrors(apiFieldErrors(error)),
  });

  const set = (changes: Partial<typeof values>) => {
    setValues((current) => ({ ...current, ...changes }));
    setErrors({});
    save.reset();
  };

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = profileSchema.safeParse(values);
    if (!parsed.success) return setErrors(zodFieldErrors(parsed.error));
    setErrors({});
    save.mutate(parsed.data);
  }

  return (
    <Card>
      <h2 className="text-2xl">Your details</h2>
      <form noValidate onSubmit={onSubmit} className="mt-6">
        <fieldset
          disabled={save.isPending}
          className="flex min-w-0 flex-col gap-4"
        >
          {save.isError && !hasFieldErrors(save.error) ? (
            <FormAlert>{getErrorMessage(save.error)}</FormAlert>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="First name"
              name="firstName"
              autoComplete="given-name"
              value={values.firstName}
              onChange={(e) => set({ firstName: e.target.value })}
              error={errors.firstName}
              required
            />
            <Input
              label="Last name"
              name="lastName"
              autoComplete="family-name"
              value={values.lastName}
              onChange={(e) => set({ lastName: e.target.value })}
              error={errors.lastName}
              required
            />
          </div>
          <Input
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={(e) => set({ email: e.target.value })}
            error={errors.email}
            hint="You sign in with it. A new email has to be confirmed."
            required
          />
          <Input
            label="Phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            value={values.phone}
            onChange={(e) => set({ phone: e.target.value })}
            error={errors.phone}
            hint="Reminders and trip updates go to this WhatsApp number."
            required
          />
          <Input
            label="Instagram (optional)"
            name="instagram"
            autoComplete="off"
            placeholder="@handle"
            value={values.instagram}
            onChange={(e) => set({ instagram: e.target.value })}
            error={errors.instagram}
          />
          <ChoiceGroup
            legend="Gender"
            name="gender"
            choices={GENDERS}
            value={values.gender}
            onChange={(gender) => set({ gender })}
            error={errors.gender}
          />
          <Button type="submit" size="lg" className="w-full">
            {save.isPending ? "Saving…" : "Save details"}
          </Button>
        </fieldset>
      </form>
    </Card>
  );
}
