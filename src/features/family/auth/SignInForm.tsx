"use client";

import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { api, getErrorMessage } from "@/lib/api";
import { signInSchema } from "@/lib/validation/common";
import { selectIsSignedIn, useAuthStore } from "@/stores/authStore";
import { FormAlert } from "../forms/FormAlert";
import { apiFieldErrors, hasFieldErrors, zodFieldErrors, type FieldErrors } from "../forms/fieldErrors";
import { AuthShell } from "./AuthShell";
import { DEFAULT_AFTER_SIGN_IN, safeNext, withNext } from "./returnTo";
import { useAfterAuthRedirect } from "./useAfterAuthRedirect";

/** WEB-41: email or phone + password, with inline and specific errors. */
export function SignInForm({ next }: { next: string | null }) {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const finish = useAfterAuthRedirect(next);

  const hydrated = useAuthStore((s) => s.hydrated);
  const isSignedIn = useAuthStore(selectIsSignedIn);
  // Set when this form signs the family in: its own redirect wins over the "already signed in" one.
  const submitted = useRef(false);

  // Already signed in: skip the form and continue to where the family was going.
  useEffect(() => {
    if (hydrated && isSignedIn && !submitted.current) {
      const { returnTo, setReturnTo } = useAuthStore.getState();
      setReturnTo(null);
      router.replace(safeNext(next) ?? safeNext(returnTo) ?? DEFAULT_AFTER_SIGN_IN);
    }
  }, [hydrated, isSignedIn, next, router]);

  const signIn = useMutation({
    mutationFn: api.auth.signIn,
    onSuccess: finish,
    onError: (error) => {
      submitted.current = false;
      setErrors(apiFieldErrors(error));
    },
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = signInSchema.safeParse({ identifier, password });
    if (!parsed.success) {
      setErrors(zodFieldErrors(parsed.error));
      return;
    }
    setErrors({});
    submitted.current = true;
    signIn.mutate(parsed.data);
  }

  const formError = signIn.isError && !hasFieldErrors(signIn.error) ? getErrorMessage(signIn.error) : null;

  return (
    <AuthShell
      title="Sign in"
      description={next?.startsWith("/book/") ? "Sign in to continue your booking." : undefined}
      footer={
        <>
          New to TripIt?{" "}
          <Link
            href={withNext("/sign-up", next)}
            className="font-semibold text-text underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
        {formError ? <FormAlert>{formError}</FormAlert> : null}
        <Input
          label="Email or phone"
          name="identifier"
          autoComplete="username"
          inputMode="email"
          value={identifier}
          onChange={(event) => setIdentifier(event.target.value)}
          error={errors.identifier}
          required
        />
        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={errors.password}
          required
        />
        <div className="-mt-1 text-end text-sm">
          <Link
            href={withNext("/forgot-password", next)}
            className="text-muted underline-offset-4 hover:text-text hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={signIn.isPending}>
          {signIn.isPending ? "Signing in…" : "Sign in"}
        </Button>
      </form>
    </AuthShell>
  );
}
