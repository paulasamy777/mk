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
    return raw ? (JSON.parse(raw) as PaymentContext) : null;
  } catch {
    return null;
  }
}
