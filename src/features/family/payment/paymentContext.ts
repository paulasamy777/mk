import type { BookingCode, PaySettle, Piastres } from "@/types";

/**
 * What the return page needs to show and to "Try again" (PAY-08): kept per payment id in sessionStorage
 * when the family leaves for Paymob. It is display data only: the payment state always comes from
 * GET /payments/:id/status, never from the address bar (PAY-09).
 */
export interface PaymentContext {
  bookingId: string;
  bookingCode: BookingCode;
  tripName: string;
  tripSlug: string | null;
  settle: PaySettle;
  amount: Piastres;
}

const PREFIX = "tripit-pay-ctx:";

/** Stored data is untrusted (edited, old format): anything that doesn't match exactly is ignored. */
function isPaymentContext(value: unknown): value is PaymentContext {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.bookingId === "string" &&
    typeof v.bookingCode === "string" &&
    /^TP-\d+$/.test(v.bookingCode) &&
    typeof v.tripName === "string" &&
    (v.tripSlug === null || typeof v.tripSlug === "string") &&
    (v.settle === "next" || v.settle === "balance") &&
    typeof v.amount === "number" &&
    Number.isInteger(v.amount) &&
    v.amount > 0
  );
}

export function savePaymentContext(paymentId: string, context: PaymentContext): void {
  try {
    sessionStorage.setItem(`${PREFIX}${paymentId}`, JSON.stringify(context));
  } catch {
    // Storage unavailable: the return page still works, without the details.
  }
}

export function readPaymentContext(paymentId: string): PaymentContext | null {
  try {
    const raw = sessionStorage.getItem(`${PREFIX}${paymentId}`);
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    return isPaymentContext(value) ? value : null;
  } catch {
    return null;
  }
}
