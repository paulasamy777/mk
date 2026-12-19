import type { IsoDateTime, Piastres } from "./common";
import type { DocumentUpload } from "./document";
import type { Installment } from "./installment";
import type { RoomMatch } from "./room";
import type { Traveller } from "./traveller";
import type { Addon } from "./trip";

/** SRS 7.1 bookings.status */
export type BookingStatus = "held" | "confirmed" | "cancelled" | "expired";

/** SRS 7.1 bookings.payment_option */
export type PaymentOption = "full" | "deposit";

/** SRS WEB-72 */
export type PermissionStatus = "not_required" | "awaiting_booker" | "awaiting_guardian" | "signed";

/** Booking code format TP-<number>, numbers start at 10421. */
export type BookingCode = `TP-${number}`;

export interface PermissionSlip {
  status: PermissionStatus;
  signedByName: string | null;
  signedAt: IsoDateTime | null;
  termsVersion: string | null;
  guardian: { name: string; whatsapp: string; signedAt: IsoDateTime | null } | null;
  /** "Share with guardian" link while pending (WEB-72). */
  guardianShareUrl: string | null;
}

export interface BookingTotals {
  /** Face totals only. The card fee is added inside Paymob and never shown (PAY-01). */
  total: Piastres;
  discount: Piastres;
  paid: Piastres;
  outstanding: Piastres;
}

export interface Booking {
  id: string;
  number: number;
  code: BookingCode;
  tripId: string;
  tripSlug: string;
  tripName: string;
  departureAt: IsoDateTime;
  status: BookingStatus;
  paymentOption: PaymentOption;
  planId: string | null;
  travellers: Traveller[];
  addons: Addon[];
  permission: PermissionSlip;
  installments: Installment[];
  totals: BookingTotals;
  /** Seat hold expiry while unpaid (WEB-57). */
  holdExpiresAt: IsoDateTime | null;
  documents: DocumentUpload[];
  /** null when the trip has Room with a friend switched off (WEB-80). */
  room: RoomMatch | null;
  /** QR payload, tripit:board:TP-<number> (OFF-01). */
  boardingCode: string;
  createdAt: IsoDateTime;
}

/** GET /payments/:id/status and the /pay/[status] return page (PAY-08, PAY-09). */
export type PaymentStatus = "pending" | "paid" | "failed";

export type PaySettle = "next" | "balance";

export interface PayResponse {
  paymentId: string;
  /** Paymob hosted checkout URL (PAY-07). */
  redirectUrl: string;
}
