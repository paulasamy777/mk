import type { ImageRef, IsoDate, IsoDateTime, Piastres } from "./common";

/** SRS 7.1 trips.visibility */
export type TripVisibility = "public" | "school";

/** SRS 7.1 trips.status (only published trips reach the website) */
export type TripStatus = "draft" | "published" | "archived";

/** SRS WEB-36. No waitlist state exists. */
export type TripBookingState = "open" | "closing_soon" | "closed" | "sold_out";

/** SRS WEB-32: school trips say "per student", open trips say "per person". */
export type PriceUnit = "per_student" | "per_person";

export type Meal = "breakfast" | "lunch" | "dinner";

export interface Destination {
  id: string;
  name: string;
  image: ImageRef;
}

export interface SchoolRef {
  id: string;
  name: string;
}

export interface TripDay {
  day: number;
  title: string;
  description: string;
  meals: Meal[];
  /** Where travellers sleep that night, null on the last day. */
  overnight: string | null;
}

export interface Addon {
  id: string;
  name: string;
  description?: string;
  price: Piastres;
}

/** One row of a payment plan. Always spelled "installment" in this codebase. */
export interface PlanInstallment {
  label: string;
  amount: Piastres;
  dueDate: IsoDate;
}

export interface PaymentPlan {
  id: string;
  name: string;
  deposit: Piastres;
  installments: PlanInstallment[];
}

/** SRS DSH-85 */
export type LateFeeRule =
  | { kind: "none" }
  | { kind: "fixed"; amount: Piastres; graceDays: number }
  | {
      kind: "percentage";
      percent: number;
      graceDays: number;
      cap: Piastres | null;
    }
  | {
      kind: "growing";
      /** The first fee. After that `amount` is added for every day or week. */
      initial: Piastres;
      amount: Piastres;
      per: "day" | "week";
      graceDays: number;
      cap: Piastres | null;
    };

/** SRS WEB-35 / DSH-83: date-based refund tiers. */
export interface CancellationTier {
  /** Applies when cancelling at least this many days before departure. */
  minDaysBeforeDeparture: number;
  refundPercent: number;
}

/** SRS DSH-86 */
export interface TripDiscounts {
  payInFull: { kind: "percent" | "fixed"; value: number } | null;
  sibling: {
    kind: "percent" | "fixed";
    value: number;
    stacksWithPayInFull: boolean;
  } | null;
}

export interface TripUpdate {
  id: string;
  postedAt: IsoDateTime;
  title: string;
  body: string;
}

/** The address always opens the newest version. */
export interface TermsFile {
  version: string;
  url: string;
}

/** WEB-75: the private album. `url` works for a few minutes only. */
export interface AlbumPhoto {
  id: string;
  url: string;
  alt: string;
  /** false when someone in the photo has no photo consent. The API sends a blurred copy then (OFF-05). */
  consent: boolean;
}

/** GET /me/trips/:id/moments: what happens on the trip, for the families on it. */
export interface TripMoments {
  updates: TripUpdate[];
  photos: AlbumPhoto[];
  /** Other families may see this traveller in the photos. */
  photoConsent: boolean;
}

export interface TripSeats {
  /** True only when no seats remain. Never true while seats remain (WEB-36). */
  soldOut: boolean;
  /** Admin switch (DSH-89). When false, `left` is null and spots left are never shown. */
  showSpotsLeft: boolean;
  left: number | null;
}

/** SRS DSH-88 / WEB-80..82 */
export interface RoomWithFriendSettings {
  enabled: boolean;
  opensAt: IsoDateTime | null;
  closesAt: IsoDateTime | null;
  peerLimit: number;
  closedByAdmin: boolean;
}

/** SRS DSH-87 / WEB-73 */
export interface DocumentRequirement {
  required: boolean;
  deadline: IsoDateTime | null;
}

/** Card / list shape returned by GET /trips. */
export interface TripSummary {
  id: string;
  slug: string;
  name: string;
  destination: Destination;
  coverImage: ImageRef;
  startDate: IsoDate;
  endDate: IsoDate;
  visibility: TripVisibility;
  school: SchoolRef | null;
  bookingState: TripBookingState;
  /** Face price. Families never see the card fee (PAY-01). */
  price: Piastres;
  priceUnit: PriceUnit;
  bookingDeadline: IsoDateTime;
  seats: TripSeats;
}

/** Full shape returned by GET /trips/:slug. */
export interface Trip extends TripSummary {
  status: TripStatus;
  summary: string;
  paymentOptions: {
    payInFull: boolean;
    deposit: boolean;
  };
  plans: PaymentPlan[];
  lateFee: LateFeeRule;
  cancellationTiers: CancellationTier[];
  discounts: TripDiscounts;
  addons: Addon[];
  itinerary: TripDay[];
  transportAndStay: string[];
  included: string[];
  notIncluded: string[];
  importantInfo: string[];
  updates: TripUpdate[];
  /** "Require parent/guardian permission" switch (WEB-54). */
  requireGuardian: boolean;
  documents: DocumentRequirement;
  /** The signed PDFs behind the permission slip (DSH-87). null until staff upload one. */
  terms: { agency: TermsFile | null; school: TermsFile | null };
  roomWithFriend: RoomWithFriendSettings;
}
