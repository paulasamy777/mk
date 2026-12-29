"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { api, getErrorMessage, queryKeys } from "@/lib/api";
import { oneTimeCodeSchema } from "@/lib/validation/auth";
import type { Account } from "@/types";
import { useResendCooldown } from "../auth/useResendCooldown";
import { FormAlert } from "../forms/FormAlert";
import { apiFieldErrors, hasFieldErrors } from "../forms/fieldErrors";

/** WEB-43: a 6-digit code to the email. Coordinators need it to see their school's trips (WEB-76). */
export function ConfirmEmail({ account }: { account: Account }) {
  const send = useMutation({ mutationFn: api.me.requestEmailCode });

  return (
    <Card className="flex flex-col gap-4">
      <h2 className="text-2xl">Confirm your email</h2>
      {account.emailConfirmed ? (
        <p className="flex items-start gap-2 text-sm text-muted">
          <CheckCircle2
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-success"
          />
          <span className="min-w-0 break-words">
            {account.email} is confirmed.
          </span>
        </p>
      ) : send.isSuccess ? (
        <CodeForm email={account.email} />
      ) : (
        <>
          <p className="text-sm break-words text-muted">
            We&apos;ll send a 6-digit code to {account.email}.
          </p>
          {send.isError ? (
            <FormAlert>{getErrorMessage(send.error)}</FormAlert>
          ) : null}
          <Button
            variant="secondary"
            onClick={() => send.mutate()}
            disabled={send.isPending}
          >
            {send.isPending ? "Sending…" : "Send code"}
          </Button>
        </>
      )}
    </Card>
  );
}

function CodeForm({ email }: { email: string }) {
  const queryClient = useQueryClient();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | undefined>();
  const cooldown = useResendCooldown();
  const confirm = useMutation({
    mutationFn: api.me.confirmEmail,
    onSuccess: (saved) => queryClient.setQueryData(queryKeys.me.account, saved),
    onError: (err) => setError(apiFieldErrors(err).code),
  });
  const resend = useMutation({
    mutationFn: api.me.requestEmailCode,
    onSuccess: () => {
      setCode("");
      setError(undefined);
      confirm.reset();
      cooldown.start();
    },
  });
  const failed = confirm.error ?? resend.error;

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = oneTimeCodeSchema.safeParse(code);
    if (!parsed.success) return setError(parsed.error.issues[0]?.message);
    setError(undefined);
    confirm.mutate(parsed.data);
  }

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
      <p className="text-sm break-words text-muted">
        We sent a 6-digit code to {email}. It works for 15 minutes.
      </p>
      {failed && !hasFieldErrors(failed) ? (
        <FormAlert>{getErrorMessage(failed)}</FormAlert>
      ) : null}
      <Input
        label="Code from the email"
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        value={code}
        onChange={(event) => setCode(event.target.value)}
        error={error}
        required
      />
      <Button type="submit" disabled={confirm.isPending}>
        {confirm.isPending ? "Checking…" : "Confirm email"}
      </Button>
      <button
        type="button"
        onClick={() => resend.mutate()}
        disabled={!cooldown.ready || resend.isPending}
        className="min-h-11 self-start text-sm font-semibold underline-offset-4 hover:underline disabled:text-muted disabled:no-underline"
      >
        {resend.isPending
          ? "Sending…"
          : cooldown.ready
            ? "Resend code"
            : `Resend code in ${cooldown.left}s`}
      </button>
    </form>
  );
}
