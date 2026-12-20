"use client";

import { useMutation } from "@tanstack/react-query";
import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { api, getErrorMessage, isApiError } from "@/lib/api";
import { newPasswordWithCodeSchema, recoveryIdentifierSchema, type RecoveryIdentifier } from "@/lib/validation/auth";
import { FormAlert } from "../forms/FormAlert";
import { apiFieldErrors, hasFieldErrors, zodFieldErrors, type FieldErrors } from "../forms/fieldErrors";
import { AuthShell } from "./AuthShell";
import { withNext } from "./returnTo";
import { useResendCooldown } from "./useResendCooldown";

type Step =
  { name: "start" } | { name: "code"; target: RecoveryIdentifier } | { name: "done"; target: RecoveryIdentifier };

const isTooManyTries = (error: unknown) => isApiError(error) && error.status === 429;

function sendCode(target: RecoveryIdentifier) {
  return target.kind === "email"
    ? api.auth.forgotPassword({ email: target.value })
    : api.auth.requestSetupCode({ phone: target.value });
}

/**
 * WEB-42: forgot password with a 6-digit email code (15 minutes), then a new password.
 * Older phone-only accounts enter their phone and set a password with a WhatsApp code.
 */
export function ForgotPasswordFlow({ next }: { next: string | null }) {
  const [step, setStep] = useState<Step>({ name: "start" });
  const signInHref = withNext("/sign-in", next);

  if (step.name === "done") {
    return (
      <AuthShell title="Password set">
        <div className="flex flex-col items-start gap-4">
          <p className="flex items-start gap-2 text-muted">
            <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-success" />
            <span>Sign in with your new password.</span>
          </p>
          <ButtonLink href={signInHref} size="lg" className="w-full">
            Sign in
          </ButtonLink>
        </div>
      </AuthShell>
    );
  }

  if (step.name === "code") {
    return (
      <CodeStep
        target={step.target}
        onBack={() => setStep({ name: "start" })}
        onDone={() => setStep({ name: "done", target: step.target })}
        signInHref={signInHref}
      />
    );
  }

  return <StartStep onSent={(target) => setStep({ name: "code", target })} signInHref={signInHref} />;
}

function StartStep({ onSent, signInHref }: { onSent: (target: RecoveryIdentifier) => void; signInHref: string }) {
  const [identifier, setIdentifier] = useState("");
  const [error, setError] = useState<string | undefined>();

  const request = useMutation({
    mutationFn: sendCode,
    onSuccess: (_data, target) => onSent(target),
    onError: (err) => setError(Object.values(apiFieldErrors(err))[0]),
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = recoveryIdentifierSchema.safeParse(identifier);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message);
      return;
    }
    setError(undefined);
    request.mutate(parsed.data);
  }

  const formError = request.isError && !hasFieldErrors(request.error) ? getErrorMessage(request.error) : null;

  return (
    <AuthShell
      title="Forgot password"
      description="We'll send you a 6-digit code."
      footer={
        <Link href={signInHref} className="font-semibold text-text underline-offset-4 hover:underline">
          Back to sign in
        </Link>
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
          error={error}
          hint="Made your account with a phone number only? Enter it to get a WhatsApp code."
          required
        />
        <Button type="submit" size="lg" className="w-full" disabled={request.isPending}>
          {request.isPending ? "Sending…" : "Send code"}
        </Button>
      </form>
    </AuthShell>
  );
}

function CodeStep({
  target,
  onBack,
  onDone,
  signInHref,
}: {
  target: RecoveryIdentifier;
  onBack: () => void;
  onDone: () => void;
  signInHref: string;
}) {
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [resent, setResent] = useState(false);
  const cooldown = useResendCooldown();

  const confirm = useMutation({
    mutationFn: (values: { code: string; password: string }) =>
      target.kind === "email"
        ? api.auth.resetPassword({ email: target.value, ...values })
        : api.auth.setupPassword({ phone: target.value, ...values }),
    onSuccess: onDone,
    onError: (error) => setErrors(apiFieldErrors(error)),
  });

  const resend = useMutation({
    mutationFn: () => sendCode(target),
    onSuccess: () => {
      setResent(true);
      setCode("");
      setErrors({});
      confirm.reset();
      cooldown.start();
    },
  });

  // Too many wrong codes (or too many resends): only a new code helps.
  const locked = isTooManyTries(confirm.error) || isTooManyTries(resend.error);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = newPasswordWithCodeSchema.safeParse({ code, password });
    if (!parsed.success) {
      setErrors(zodFieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setResent(false);
    confirm.mutate(parsed.data);
  }

  const confirmError = confirm.isError && !hasFieldErrors(confirm.error) ? getErrorMessage(confirm.error) : null;
  const sentTo =
    target.kind === "email" ? (
      <>
        We sent a 6-digit code to <span className="break-all text-text">{target.value}</span>. It works for 15 minutes.
      </>
    ) : (
      <>
        We sent a 6-digit code on WhatsApp to <span className="break-all text-text">{target.value}</span>.
      </>
    );

  return (
    <AuthShell
      title={target.kind === "email" ? "Check your email" : "Check WhatsApp"}
      description={sentTo}
      footer={
        <Link href={signInHref} className="font-semibold text-text underline-offset-4 hover:underline">
          Back to sign in
        </Link>
      }
    >
      <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
        {confirmError ? <FormAlert>{confirmError}</FormAlert> : null}
        {resend.isError ? <FormAlert>{getErrorMessage(resend.error)}</FormAlert> : null}
        {resent && !confirm.isError ? <FormAlert tone="success">We sent a new code.</FormAlert> : null}
        <Input
          label={target.kind === "email" ? "Code from the email" : "Code from WhatsApp"}
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          error={errors.code}
          disabled={locked || confirm.isPending}
          required
        />
        <Input
          label="New password"
          name="password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={errors.password}
          hint="At least 8 characters"
          disabled={locked || confirm.isPending}
          required
        />
        <Button type="submit" size="lg" className="w-full" disabled={confirm.isPending || locked}>
          {confirm.isPending ? "Saving…" : "Set new password"}
        </Button>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm">
          <button
            type="button"
            onClick={() => resend.mutate()}
            disabled={!cooldown.ready || resend.isPending || confirm.isPending}
            className="font-semibold text-text underline-offset-4 hover:underline disabled:text-muted disabled:no-underline"
          >
            {resend.isPending ? "Sending…" : cooldown.ready ? "Resend code" : `Resend code in ${cooldown.left}s`}
          </button>
          <button
            type="button"
            onClick={onBack}
            // Leaving while a confirmation is pending would let its late result change the page.
            disabled={confirm.isPending}
            className="text-muted underline-offset-4 hover:text-text hover:underline disabled:no-underline"
          >
            Use a different email or phone
          </button>
        </div>
      </form>
    </AuthShell>
  );
}
