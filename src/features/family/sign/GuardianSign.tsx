"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, MessageCircle, SearchX } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorState } from "@/components/ui/ErrorState";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { api, getErrorMessage, isApiError, queryKeys, type GuardianRelation, type SignSession } from "@/lib/api";
import { guardianSignSchema } from "@/lib/validation/sign";
import { useResendCooldown } from "../auth/useResendCooldown";
import { ChoiceGroup } from "../forms/ChoiceGroup";
import { FormAlert } from "../forms/FormAlert";
import { apiFieldErrors, hasFieldErrors, zodFieldErrors, type FieldErrors } from "../forms/fieldErrors";

function Shell({ children }: { children: ReactNode }) {
  return (
    <section className="container-page flex flex-1 justify-center py-10 sm:py-16">
      <div className="w-full max-w-lg min-w-0">{children}</div>
    </section>
  );
}

function Done({ session }: { session: SignSession }) {
  return (
    <Card className="flex flex-col items-start gap-4 sm:p-8" role="status">
      <CheckCircle2 aria-hidden="true" className="size-10 text-success" />
      <h1 className="text-3xl sm:text-4xl">Permission signed</h1>
      <p className="text-muted">
        Thank you. {session.travellerName} has your permission for {session.tripName}. You can close this page.
      </p>
    </Card>
  );
}

function SignForm({ session, token }: { session: SignSession; token: string }) {
  const queryClient = useQueryClient();
  const [code, setCode] = useState("");
  const [fullName, setFullName] = useState("");
  const [relation, setRelation] = useState<GuardianRelation | "">("");
  const [idLast4, setIdLast4] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [sentOnce, setSentOnce] = useState(false);
  const cooldown = useResendCooldown();

  const requestCode = useMutation({
    mutationFn: () => api.sign.requestCode(token),
    onSuccess: () => {
      setSentOnce(true);
      cooldown.start();
      // A new code unlocks the form after "too many tries".
      submit.reset();
      setErrors({});
    },
  });

  const submit = useMutation({
    mutationFn: (input: Parameters<typeof api.sign.submit>[1]) => api.sign.submit(token, input),
    onSuccess: async (updated) => {
      // A refetch that started before signing must not overwrite the signed state.
      await queryClient.cancelQueries({ queryKey: queryKeys.sign(token) });
      queryClient.setQueryData(queryKeys.sign(token), updated);
    },
    onError: (error) => setErrors(apiFieldErrors(error)),
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = guardianSignSchema(session.askIdLast4).safeParse({
      code,
      fullName,
      relation,
      idLast4: session.askIdLast4 ? idLast4 : null,
    });
    if (!parsed.success) {
      setErrors(zodFieldErrors(parsed.error));
      return;
    }
    setErrors({});
    submit.mutate(parsed.data);
  }

  const locked = isApiError(submit.error) && submit.error.status === 429;
  const formError = submit.isError && !hasFieldErrors(submit.error) ? getErrorMessage(submit.error) : null;

  if (!sentOnce) {
    return (
      <Card className="flex flex-col gap-5 sm:p-8">
        <h1 className="text-3xl sm:text-4xl">Permission slip</h1>
        <p>
          <span className="font-semibold">{session.travellerName}</span> is booked on{" "}
          <span className="font-semibold">{session.tripName}</span> and needs a parent or guardian to sign.
        </p>
        <p className="text-sm text-muted">First, we&apos;ll send a 6-digit code to your WhatsApp.</p>
        {requestCode.isError ? <FormAlert>{getErrorMessage(requestCode.error)}</FormAlert> : null}
        <Button
          size="lg"
          className="w-full sm:w-auto sm:self-start"
          disabled={requestCode.isPending}
          iconLeft={<MessageCircle aria-hidden="true" className="size-5" />}
          onClick={() => requestCode.mutate()}
        >
          {requestCode.isPending ? "Sending…" : "Send me the code"}
        </Button>
      </Card>
    );
  }

  return (
    <Card className="sm:p-8">
      <h1 className="text-3xl sm:text-4xl">Sign the permission</h1>
      <p className="mt-2 text-muted">
        For <span className="text-text">{session.travellerName}</span> to join{" "}
        <span className="text-text">{session.tripName}</span>.
      </p>
      <form noValidate onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
        <FormAlert tone="info">We sent a 6-digit code to your WhatsApp.</FormAlert>
        {formError ? <FormAlert>{formError}</FormAlert> : null}
        {requestCode.isError ? <FormAlert>{getErrorMessage(requestCode.error)}</FormAlert> : null}
        <Input
          label="Code from WhatsApp"
          inputMode="numeric"
          autoComplete="one-time-code"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          error={errors.code}
          disabled={locked}
        />
        <Input
          label="Your full name"
          autoComplete="name"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          error={errors.fullName}
          hint="Typing your name is your signature."
        />
        <ChoiceGroup
          legend="You are the traveller's"
          name="relation"
          choices={[
            { value: "parent", label: "Parent" },
            { value: "legal_guardian", label: "Legal guardian" },
          ]}
          value={relation}
          onChange={setRelation}
          error={errors.relation}
        />
        {session.askIdLast4 ? (
          <Input
            label="Last 4 digits of your ID"
            inputMode="numeric"
            autoComplete="off"
            maxLength={4}
            value={idLast4}
            onChange={(event) => setIdLast4(event.target.value)}
            error={errors.idLast4}
          />
        ) : null}
        <Button type="submit" size="lg" className="w-full" disabled={submit.isPending || locked}>
          {submit.isPending ? "Signing…" : "Sign permission"}
        </Button>
        <button
          type="button"
          onClick={() => requestCode.mutate()}
          disabled={!cooldown.ready || requestCode.isPending}
          className="self-start text-sm font-semibold text-text underline-offset-4 hover:underline disabled:text-muted disabled:no-underline"
        >
          {requestCode.isPending
            ? "Sending…"
            : cooldown.ready
              ? "Send a new code"
              : `Send a new code in ${cooldown.left}s`}
        </button>
      </form>
    </Card>
  );
}

/** WEB-120, WEB-121: the guardian's signing page. Public (no account), noindex, links to nothing private. */
export function GuardianSign({ token }: { token: string }) {
  const session = useQuery({ queryKey: queryKeys.sign(token), queryFn: () => api.sign.get(token) });

  let body: ReactNode;
  if (session.isPending) {
    body = (
      <Card className="flex flex-col gap-4 sm:p-8" aria-busy="true">
        <span className="sr-only">Loading…</span>
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-20 w-full" />
      </Card>
    );
  } else if (session.isError) {
    body =
      isApiError(session.error) && session.error.status === 404 ? (
        <Card className="flex flex-col items-start gap-4 sm:p-8">
          <SearchX aria-hidden="true" className="size-10 text-muted" />
          <h1 className="text-3xl sm:text-4xl">We couldn&apos;t find this link</h1>
          <p className="text-muted">
            It may be old or copied wrong. Ask the person who booked the trip to share the link again.
          </p>
        </Card>
      ) : (
        <ErrorState error={session.error} onRetry={() => void session.refetch()} />
      );
  } else if (session.data.alreadySigned) {
    body = <Done session={session.data} />;
  } else {
    // Keyed by token: nothing typed for one link carries over to another.
    body = <SignForm key={token} session={session.data} token={token} />;
  }

  return <Shell>{body}</Shell>;
}
