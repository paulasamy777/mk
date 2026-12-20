"use client";

import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { api, getErrorMessage, isApiError } from "@/lib/api";
import { signUpSchema, type SignUpFormValues } from "@/lib/validation/common";
import type { Gender } from "@/types";
import { ChoiceGroup } from "../forms/ChoiceGroup";
import { FormAlert } from "../forms/FormAlert";
import { apiFieldErrors, hasFieldErrors, zodFieldErrors, type FieldErrors } from "../forms/fieldErrors";
import { AuthShell } from "./AuthShell";
import { selectIsSignedIn, useAuthStore } from "@/stores/authStore";
import { DEFAULT_AFTER_SIGN_IN, safeNext, withNext } from "./returnTo";
import { useAfterAuthRedirect } from "./useAfterAuthRedirect";

const GENDERS = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
] as const satisfies ReadonlyArray<{ value: Gender; label: string }>;

type FormState = Omit<SignUpFormValues, "gender" | "instagram"> & { gender: Gender | ""; instagram: string };

const EMPTY: FormState = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  instagram: "",
  gender: "",
  password: "",
};

/** WEB-40: complete sign-up with specific inline errors. */
export function SignUpForm({ next }: { next: string | null }) {
  const [values, setValues] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const finish = useAfterAuthRedirect(next);
  const router = useRouter();
  const hydrated = useAuthStore((s) => s.hydrated);
  const isSignedIn = useAuthStore(selectIsSignedIn);
  // Set when this form signs the family in: its own redirect wins over the "already signed in" one.
  const submitted = useRef(false);

  // Already signed in: never create a second account over the current session.
  useEffect(() => {
    if (hydrated && isSignedIn && !submitted.current) {
      const { returnTo, setReturnTo } = useAuthStore.getState();
      setReturnTo(null);
      router.replace(safeNext(next) ?? safeNext(returnTo) ?? DEFAULT_AFTER_SIGN_IN);
    }
  }, [hydrated, isSignedIn, next, router]);

  const signUp = useMutation({
    mutationFn: api.auth.signUp,
    onSuccess: finish,
    onError: (error) => {
      submitted.current = false;
      setErrors(apiFieldErrors(error));
    },
  });

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    // An API message about the old values (for example "account exists") no longer applies.
    if (signUp.isError) signUp.reset();
    // Clear a field's error as soon as the family edits it.
    if (errors[key]) {
      setErrors((current) => {
        const rest = { ...current };
        delete rest[key];
        return rest;
      });
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = signUpSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(zodFieldErrors(parsed.error));
      return;
    }
    setErrors({});
    submitted.current = true;
    signUp.mutate(parsed.data);
  }

  const accountExists = isApiError(signUp.error) && signUp.error.code === "account_exists";
  const formError =
    signUp.isError && (accountExists || !hasFieldErrors(signUp.error)) ? getErrorMessage(signUp.error) : null;

  return (
    <AuthShell
      title="Create your account"
      footer={
        <>
          Already have an account?{" "}
          <Link
            href={withNext("/sign-in", next)}
            className="font-semibold text-text underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form noValidate onSubmit={onSubmit}>
        {/* Locked while the request runs, so a late API error can't land on a field the family already fixed. */}
        <fieldset disabled={signUp.isPending} className="flex min-w-0 flex-col gap-4">
          {formError ? (
            <FormAlert>
              {formError}
              {accountExists ? (
                <>
                  {" "}
                  <Link href={withNext("/sign-in", next)} className="font-semibold underline underline-offset-4">
                    Go to sign in
                  </Link>
                </>
              ) : null}
            </FormAlert>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="First name"
              name="firstName"
              autoComplete="given-name"
              value={values.firstName}
              onChange={(e) => set("firstName", e.target.value)}
              error={errors.firstName}
              required
            />
            <Input
              label="Last name"
              name="lastName"
              autoComplete="family-name"
              value={values.lastName}
              onChange={(e) => set("lastName", e.target.value)}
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
            onChange={(e) => set("email", e.target.value)}
            error={errors.email}
            required
          />
          <Input
            label="Phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            placeholder="01xxxxxxxxx"
            value={values.phone}
            onChange={(e) => set("phone", e.target.value)}
            error={errors.phone}
            hint="01xxxxxxxxx or +20"
            required
          />
          <Input
            label="Instagram (optional)"
            name="instagram"
            autoComplete="off"
            placeholder="@handle"
            value={values.instagram}
            onChange={(e) => set("instagram", e.target.value)}
            error={errors.instagram}
            hint="Handle or profile link"
          />
          <ChoiceGroup
            legend="Gender"
            name="gender"
            choices={GENDERS}
            value={values.gender}
            onChange={(gender) => set("gender", gender)}
            error={errors.gender}
          />
          <Input
            label="Password"
            name="password"
            type="password"
            autoComplete="new-password"
            value={values.password}
            onChange={(e) => set("password", e.target.value)}
            error={errors.password}
            hint="At least 8 characters"
            required
          />
          <Button type="submit" size="lg" className="w-full" disabled={signUp.isPending}>
            {signUp.isPending ? "Creating account…" : "Create account"}
          </Button>
        </fieldset>
      </form>
    </AuthShell>
  );
}
