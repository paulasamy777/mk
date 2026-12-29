"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, LogOut } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { api, queryKeys } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { useSignOut } from "../auth/useSignOut";
import { useUnauthorizedRedirect } from "../auth/useUnauthorizedRedirect";
import { ConfirmEmail } from "./ConfirmEmail";
import { DetailsForm } from "./DetailsForm";
import { PasswordForm } from "./PasswordForm";

/** WEB-43, WEB-76: details, email code, password and signing out. */
export function Profile() {
  const account = useQuery({
    queryKey: queryKeys.me.account,
    queryFn: api.me.get,
  });
  useUnauthorizedRedirect(account.error);
  const { signOut, pending } = useSignOut();
  // The header and the booking form read the account from the store.
  useEffect(() => {
    if (account.data) useAuthStore.getState().setAccount(account.data);
  }, [account.data]);

  return (
    <section className="container-page py-8 sm:py-12">
      <Link
        href="/my"
        className="inline-flex min-h-11 items-center gap-2 text-sm text-muted underline-offset-4 hover:text-text hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        My trips
      </Link>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-5xl sm:text-7xl">Your profile</h1>
        <Button
          variant="outline"
          iconLeft={<LogOut aria-hidden="true" className="size-4" />}
          onClick={() => void signOut()}
          disabled={pending}
        >
          {pending ? "Signing out…" : "Sign out"}
        </Button>
      </div>
      <div className="mt-8">
        {account.data ? (
          <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
            {/* Keyed, so the form starts again from what the API saved. */}
            <DetailsForm
              key={JSON.stringify(account.data)}
              account={account.data}
            />
            <div className="flex min-w-0 flex-col gap-6">
              <ConfirmEmail key={account.data.email} account={account.data} />
              <PasswordForm />
            </div>
          </div>
        ) : account.isError ? (
          <ErrorState
            error={account.error}
            onRetry={() => void account.refetch()}
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-2" aria-busy="true">
            <span className="sr-only">Loading…</span>
            <Skeleton className="h-96" />
            <Skeleton className="h-72" />
          </div>
        )}
      </div>
    </section>
  );
}
