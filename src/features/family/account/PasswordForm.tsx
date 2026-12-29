"use client";

import { useMutation } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { api, getErrorMessage } from "@/lib/api";
import { changePasswordSchema } from "@/lib/validation/auth";
import { FormAlert } from "../forms/FormAlert";
import {
  apiFieldErrors,
  hasFieldErrors,
  zodFieldErrors,
  type FieldErrors,
} from "../forms/fieldErrors";

const EMPTY = { current: "", password: "" };

/** WEB-43: a new password signs out every other phone and computer. */
export function PasswordForm() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const change = useMutation({
    mutationFn: api.me.changePassword,
    onSuccess: () => setValues(EMPTY),
    onError: (error) => setErrors(apiFieldErrors(error)),
  });

  const set = (changes: Partial<typeof values>) => {
    setValues((current) => ({ ...current, ...changes }));
    setErrors({});
    change.reset();
  };

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = changePasswordSchema.safeParse(values);
    if (!parsed.success) return setErrors(zodFieldErrors(parsed.error));
    setErrors({});
    change.mutate(parsed.data);
  }

  return (
    <Card>
      <h2 className="text-2xl">Password</h2>
      <p className="mt-2 text-sm text-muted">
        A new password signs you out everywhere else.
      </p>
      <form noValidate onSubmit={onSubmit} className="mt-6">
        <fieldset
          disabled={change.isPending}
          className="flex min-w-0 flex-col gap-4"
        >
          {change.isSuccess ? (
            <FormAlert tone="success">Your password is changed.</FormAlert>
          ) : null}
          {change.isError && !hasFieldErrors(change.error) ? (
            <FormAlert>{getErrorMessage(change.error)}</FormAlert>
          ) : null}
          <Input
            label="Current password"
            name="current"
            type="password"
            autoComplete="current-password"
            value={values.current}
            onChange={(e) => set({ current: e.target.value })}
            error={errors.current}
            required
          />
          <Input
            label="New password"
            name="password"
            type="password"
            autoComplete="new-password"
            value={values.password}
            onChange={(e) => set({ password: e.target.value })}
            error={errors.password}
            hint="At least 8 characters"
            required
          />
          <Button type="submit" variant="secondary" className="w-full">
            {change.isPending ? "Saving…" : "Change password"}
          </Button>
        </fieldset>
      </form>
    </Card>
  );
}
