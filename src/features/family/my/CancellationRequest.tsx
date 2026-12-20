"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { api, getErrorMessage, queryKeys } from "@/lib/api";
import { cancellationReasonSchema } from "@/lib/validation/myTrips";
import type { Booking } from "@/types";
import { FormAlert } from "../forms/FormAlert";
import { apiFieldErrors } from "../forms/fieldErrors";

/**
 * WEB-74: the family asks to cancel and gives a reason. This only records the request:
 * staff decide any refund, so no amount is promised here.
 */
export function CancellationRequest({ booking }: { booking: Booking }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | undefined>();

  const request = useMutation({
    mutationFn: (value: string) => api.me.cancelRequest(booking.id, { reason: value }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.me.trips });
    },
    onError: (err) => setError(apiFieldErrors(err).reason),
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = cancellationReasonSchema.safeParse(reason);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message);
      return;
    }
    setError(undefined);
    request.mutate(parsed.data);
  }

  if (request.isSuccess) {
    return (
      <p className="flex items-start gap-2 text-sm" role="status">
        <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" />
        Cancellation request sent. Our team will contact you about it.
      </p>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-sm text-muted underline-offset-4 hover:text-text hover:underline"
      >
        Request a cancellation
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Request a cancellation">
        <form noValidate onSubmit={submit} className="flex flex-col gap-4">
          <p className="text-sm text-muted">
            Tell us why. Our team reviews every request and decides any refund from the trip&apos;s cancellation rules.
          </p>
          {request.isError && !apiFieldErrors(request.error).reason ? (
            <FormAlert>{getErrorMessage(request.error)}</FormAlert>
          ) : null}
          <Textarea
            label="Reason"
            rows={4}
            value={reason}
            onChange={(event) => {
              setReason(event.target.value);
              if (error) setError(undefined);
            }}
            error={error}
            required
          />
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Keep my booking
            </Button>
            <Button type="submit" variant="secondary" disabled={request.isPending}>
              {request.isPending ? "Sending…" : "Send request"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
