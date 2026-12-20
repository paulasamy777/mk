"use client";

import { useMutation } from "@tanstack/react-query";
import { useCallback, useRef, useState } from "react";
import { api } from "@/lib/api";
import type { BookingCode, PaySettle, Piastres } from "@/types";
import { attemptKey } from "./idempotency";
import { savePaymentContext } from "./paymentContext";

export interface Handoff {
  redirectUrl: string;
  amount: Piastres;
  bookingCode: BookingCode;
  tripName: string;
}

export interface PayRequest {
  bookingId: string;
  bookingCode: BookingCode;
  tripName: string;
  tripSlug?: string | null;
  settle: PaySettle;
  amount: Piastres;
}

/**
 * POST /bookings/:id/pay with an Idempotency-Key (PAY-09), then the Paymob hand-off (PAY-07).
 * A second click while a request is in flight is ignored, so a double click sends one request.
 * Used by step 4 and by "Pay next installment" / "Pay the rest" in My Trips (WEB-71).
 */
export function usePayment() {
  const inFlight = useRef(false);
  const [handoff, setHandoff] = useState<Handoff | null>(null);

  const mutation = useMutation({
    mutationFn: (request: PayRequest) =>
      api.bookings.pay(request.bookingId, {
        settle: request.settle,
        idempotencyKey: attemptKey(request.bookingId, request.settle),
      }),
    onSuccess: (response, request) => {
      savePaymentContext(response.paymentId, {
        bookingId: request.bookingId,
        bookingCode: request.bookingCode,
        tripName: request.tripName,
        tripSlug: request.tripSlug ?? null,
        settle: request.settle,
        amount: request.amount,
      });
      setHandoff({
        redirectUrl: response.redirectUrl,
        amount: request.amount,
        bookingCode: request.bookingCode,
        tripName: request.tripName,
      });
    },
    onSettled: () => {
      inFlight.current = false;
    },
  });

  const { mutate } = mutation;
  const pay = useCallback(
    (request: PayRequest) => {
      if (inFlight.current) return;
      inFlight.current = true;
      mutate(request);
    },
    [mutate],
  );

  return { pay, handoff, isPending: mutation.isPending || handoff !== null, error: mutation.error };
}
