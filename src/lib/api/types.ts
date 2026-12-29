import type {
  Account,
  AuthSession,
  Booking,
  BookingCode,
  DocumentSide,
  DocumentUpload,
  EstimateRules,
  IdType,
  PaySettle,
  PayResponse,
  PaymentOption,
  PaymentStatus,
  PlanRequestInput,
  Quote,
  QuoteAnswer,
  RoomMatch,
  SignInInput,
  SignUpInput,
  SiteContent,
  Traveller,
  Trip,
  TripMoments,
  TripSummary,
} from "@/types";

/** POST /bookings body (WEB-50..55). */
export interface CreateBookingInput {
  tripSlug: string;
  travellers: Array<Omit<Traveller, "id">>;
  addonIds: string[];
  paymentOption: PaymentOption;
  planId: string | null;
  schoolCode: string | null;
}

export interface BookingReview {
  bookingId: string;
  dueNow: number;
  total: number;
  discount: number;
  lines: Array<{ label: string; amount: number }>;
}

/** WEB-120: who signs the guardian permission. */
export type GuardianRelation = "parent" | "legal_guardian";

/** POST /sign/:token body (WEB-120). `idLast4` only when the session asks for it. */
export interface SignSubmitInput {
  code: string;
  fullName: string;
  relation: GuardianRelation;
  idLast4: string | null;
}

export interface SignSession {
  token: string;
  tripName: string;
  travellerName: string;
  askIdLast4: boolean;
  alreadySigned: boolean;
}

/**
 * The single typed client for the TripIt public API (SRS 7.2).
 * Both the HTTP client and the mock implement this, so UI code never knows which one it talks to.
 */
export interface TripItApi {
  site: {
    get(): Promise<SiteContent>;
  };
  trips: {
    list(params?: { school?: string }): Promise<TripSummary[]>;
    get(slug: string): Promise<Trip>;
    resolveCode(
      code: string,
    ): Promise<{ slug: string; schoolId: string; schoolName: string }>;
  };
  auth: {
    signUp(input: SignUpInput): Promise<AuthSession>;
    signIn(input: SignInInput): Promise<AuthSession>;
    signOut(): Promise<void>;
    forgotPassword(input: { email: string }): Promise<void>;
    resetPassword(input: {
      email: string;
      code: string;
      password: string;
    }): Promise<void>;
    /** WEB-42: older phone-only accounts get a one-time WhatsApp code to set a password. */
    requestSetupCode(input: { phone: string }): Promise<void>;
    /** WEB-42: set the first password of a phone-only account with the WhatsApp code. */
    setupPassword(input: {
      phone: string;
      code: string;
      password: string;
    }): Promise<void>;
  };
  me: {
    get(): Promise<Account>;
    trips(): Promise<Booking[]>;
    trip(id: string): Promise<Booking>;
    cancelRequest(id: string, input: { reason: string }): Promise<void>;
    /** WEB-75: news and photos of the trip. The photo links work for a few minutes only. */
    moments(id: string): Promise<TripMoments>;
    /** The receipt as a PDF. The link works for a few minutes only. */
    receipt(id: string): Promise<{ url: string; fileName: string }>;
    setPhotoConsent(id: string, consent: boolean): Promise<TripMoments>;
    /** WEB-43. A new email has to be confirmed again. */
    save(input: Partial<Omit<SignUpInput, "password">>): Promise<Account>;
    /** WEB-43: signs out every other session. */
    changePassword(input: { current: string; password: string }): Promise<void>;
    requestEmailCode(): Promise<void>;
    confirmEmail(code: string): Promise<Account>;
  };
  bookings: {
    create(input: CreateBookingInput): Promise<Booking>;
    byCode(code: BookingCode): Promise<Booking>;
    signSlip(
      id: string,
      input: {
        fullName: string;
        guardian: { name: string; whatsapp: string } | null;
      },
    ): Promise<Booking>;
    review(id: string): Promise<BookingReview>;
    pay(
      id: string,
      input: { settle: PaySettle; idempotencyKey: string },
    ): Promise<PayResponse>;
    uploadDocument(
      id: string,
      input: {
        travellerId: string;
        type: IdType;
        side: DocumentSide;
        file: File | Blob;
      },
    ): Promise<DocumentUpload>;
    roomPick(
      id: string,
      input: { travellerId: string; friendTravellerId: string },
    ): Promise<RoomMatch>;
  };
  payments: {
    status(
      paymentId: string,
    ): Promise<{ status: PaymentStatus; bookingCode: BookingCode | null }>;
  };
  sign: {
    get(token: string): Promise<SignSession>;
    /** POST /sign/:token/code: sends the guardian a one-time WhatsApp code (WEB-120). */
    requestCode(token: string): Promise<void>;
    /** POST /sign/:token: the guardian's signature. A second signature is a no-op (WEB-121). */
    submit(token: string, input: SignSubmitInput): Promise<SignSession>;
  };
  quotes: {
    /** The key is in the link that TripIt sends to the school (DSH-32). */
    get(key: string): Promise<Quote>;
    answer(key: string, input: QuoteAnswer): Promise<Quote>;
  };
  plan: {
    /** What the live price is worked out from (Dashboard → Settings → Estimate rules). */
    estimateRules(): Promise<EstimateRules>;
    /** POST /plan-requests with a client-made `Idempotency-Key` (UUID), so one draft makes one request. */
    submit(
      input: PlanRequestInput,
      options: { idempotencyKey: string },
    ): Promise<{ requestId: string }>;
  };
}
