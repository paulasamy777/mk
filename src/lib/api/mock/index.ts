import type {
  AuthSession,
  Booking,
  DocumentUpload,
  TripMoments,
} from "@/types";
import { ApiError } from "../errors";
import type { SignSession, TripItApi } from "../types";
import {
  buildMockBooking,
  mockAccount,
  mockBookings,
  MOCK_ROOM_SCENARIOS,
  signMockSlip,
} from "./data/bookings";
import { mockEstimateRules } from "./data/estimate-rules";
import { mockQuotes } from "./data/quotes";
import { mockSite } from "./data/site";
import { MOCK_SCHOOL_CODES, mockTrips, toSummary } from "./data/trips";

/**
 * In-memory mock of the TripIt API. Same interface as the HTTP client.
 *
 * Handy mock inputs:
 *  - School code RIVERSIDE27 unlocks the school-only Fayoum trip.
 *  - Sign in: any email/phone + any 8+ char password. Password "wrongpass" → wrong-password error.
 *  - Sign in with locked@example.com → "too many tries" (429).
 *  - Sign up with taken@example.com → "account exists" error.
 *  - Password codes (reset and phone-only setup): 000000 → wrong code, 999999 → too many tries.
 *    Forgot password for locked@example.com, or a setup code for 01099999999 → too many tries.
 *  - Booking with ID number 30905140100000 on Fayoum → duplicate_student (WEB-51).
 *  - Payment ids: pay_paid, pay_failed, anything else → pending.
 *  - Guardian tokens: demo-token (valid), signed-token (already signed), others → not found.
 *    Signing codes: 000000 wrong, 999999 too many tries, any other 6 digits work. Last 4 ID digits are asked.
 */

const MOCK_LATENCY_MS = 250;

function delay<T>(value: T): Promise<T> {
  const copy = structuredClone(value);
  return new Promise((resolve) =>
    setTimeout(() => resolve(copy), MOCK_LATENCY_MS),
  );
}

function fail(
  status: number,
  code: string,
  message: string,
  fields?: Record<string, string>,
): Promise<never> {
  return new Promise((_, reject) =>
    setTimeout(
      () => reject(new ApiError(status, { code, message, fields })),
      MOCK_LATENCY_MS,
    ),
  );
}

const notFound = () => fail(404, "not_found", "We couldn't find that page.");

const tooManyTries = () =>
  fail(
    429,
    "too_many_tries",
    "Too many tries. Wait 15 minutes, then try again.",
  );

/** Shared by reset and phone-only setup: 000000 is wrong, 999999 has used up its tries. */
function checkCode(code: string): Promise<undefined> {
  if (code === "000000")
    return fail(400, "invalid_code", "That code is wrong or expired.", {
      code: "Check this code.",
    });
  if (code === "999999") return tooManyTries();
  return delay(undefined);
}

function findBooking(idOrCode: string): Booking | undefined {
  return mockBookings.find((b) => b.id === idOrCode || b.code === idOrCode);
}

/** Plan a Trip requests made during this mock session, by Idempotency-Key. */
const planRequestsByKey = new Map<string, string>();

/** Guardian links signed during this mock session (WEB-121). */
const signedTokens = new Set<string>(["signed-token"]);

/** The one booking a guardian link belongs to: `g-<number>` for new bookings, `demo-token` for TP-10423. */
function bookingForToken(token: string) {
  const own = /^g-(\d+)$/.exec(token);
  if (own) return mockBookings.find((b) => b.number === Number(own[1])) ?? null;
  if (token === "demo-token")
    return mockBookings.find((b) => b.code === "TP-10423") ?? null;
  return null;
}

function signSession(token: string): SignSession | null {
  if (token === "signed-token") {
    return {
      token,
      tripName: "Ras Sudr Seniors",
      travellerName: "Nour Ahmed Hassan",
      askIdLast4: true,
      alreadySigned: true,
    };
  }
  const booking = bookingForToken(token);
  if (!booking || !booking.permission.guardian) return null;
  return {
    token,
    tripName: booking.tripName,
    travellerName: booking.travellers.map((t) => t.fullName).join(", "),
    askIdLast4: true,
    alreadySigned:
      signedTokens.has(token) || booking.permission.guardian.signedAt !== null,
  };
}

function session(): AuthSession {
  return { token: "mock-token", account: mockAccount };
}

const photoConsents = new Set<string>();

/** WEB-75: one photo everyone may see and one that is blurred by the API. */
function momentsOf(booking: Booking): TripMoments {
  const trip = mockTrips.find((t) => t.slug === booking.tripSlug);
  const isGoing = booking.status === "confirmed";
  return {
    updates: isGoing ? (trip?.updates ?? []) : [],
    photos:
      isGoing && trip
        ? [
            { id: "photo-1", url: "/images/home/gallery-1.jpg", consent: true },
            { id: "photo-2", url: "/images/home/film-1.jpg", consent: false },
          ].map((photo) => ({ ...photo, alt: `Photo from ${trip.name}` }))
        : [],
    photoConsent: photoConsents.has(booking.id),
  };
}

export const mockApi: TripItApi = {
  site: {
    get: () => delay(mockSite),
  },

  trips: {
    list: (params) => {
      const school = params?.school?.toUpperCase();
      const unlocked = school ? MOCK_SCHOOL_CODES[school]?.schoolId : undefined;
      const visible = mockTrips.filter(
        (t) =>
          t.visibility === "public" || (unlocked && t.school?.id === unlocked),
      );
      return delay(visible.map(toSummary));
    },
    get: (slug) => {
      const trip = mockTrips.find((t) => t.slug === slug);
      return trip ? delay(trip) : notFound();
    },
    resolveCode: (code) => {
      const match = MOCK_SCHOOL_CODES[code.trim().toUpperCase()];
      return match
        ? delay(match)
        : fail(
            404,
            "invalid_code",
            "That school code didn't work. Check it and try again.",
            {
              code: "Check this code.",
            },
          );
    },
  },

  auth: {
    signUp: (input) =>
      input.email.toLowerCase() === "taken@example.com"
        ? fail(
            409,
            "account_exists",
            "An account with this email already exists. Sign in instead.",
            {
              email: "Already registered.",
            },
          )
        : delay({
            token: "mock-token",
            account: {
              ...mockAccount,
              ...input,
              id: "acc-new",
              emailConfirmed: false,
            },
          }),
    signIn: (input) => {
      if (input.identifier.trim().toLowerCase() === "locked@example.com")
        return tooManyTries();
      return input.password === "wrongpass"
        ? fail(
            401,
            "wrong_password",
            "Wrong password. Try again or reset it.",
            {
              password: "Wrong password.",
            },
          )
        : delay(session());
    },
    signOut: () => delay(undefined),
    forgotPassword: (input) =>
      input.email.trim().toLowerCase() === "locked@example.com"
        ? tooManyTries()
        : delay(undefined),
    resetPassword: (input) => checkCode(input.code),
    requestSetupCode: (input) =>
      input.phone.endsWith("1099999999") ? tooManyTries() : delay(undefined),
    setupPassword: (input) => checkCode(input.code),
  },

  me: {
    get: () => delay(mockAccount),
    trips: () => delay(mockBookings),
    trip: (id) => {
      const booking = findBooking(id);
      return booking ? delay(booking) : notFound();
    },
    cancelRequest: (id) => (findBooking(id) ? delay(undefined) : notFound()),
    receipt: (id) => {
      const booking = findBooking(id);
      return booking
        ? delay({
            url: "/images/home/gallery-1.jpg",
            fileName: `tripit-receipt-${booking.code}.pdf`,
          })
        : notFound();
    },
    moments: (id) => {
      const booking = findBooking(id);
      return booking ? delay(momentsOf(booking)) : notFound();
    },
    setPhotoConsent: (id, consent) => {
      const booking = findBooking(id);
      if (!booking) return notFound();
      if (consent) photoConsents.add(booking.id);
      else photoConsents.delete(booking.id);
      return delay(momentsOf(booking));
    },
    save: (input) =>
      delay({
        ...mockAccount,
        ...input,
        emailConfirmed:
          mockAccount.emailConfirmed &&
          (input.email ?? mockAccount.email) === mockAccount.email,
      }),
    changePassword: ({ current }) =>
      current === "wrongpass"
        ? fail(422, "wrong_password", "Your current password is not right.", {
            current: "Check this password.",
          })
        : delay(undefined),
    requestEmailCode: () => delay(undefined),
    confirmEmail: (code) =>
      code === "000000"
        ? fail(422, "invalid_code", "That code is not right.", {
            code: "Check this code.",
          })
        : delay({ ...mockAccount, emailConfirmed: true }),
  },

  bookings: {
    create: (input) => {
      const trip = mockTrips.find((t) => t.slug === input.tripSlug);
      if (!trip) return notFound();
      if (trip.bookingState === "sold_out")
        return fail(409, "sold_out", "This trip is sold out.");
      if (trip.bookingState === "closed")
        return fail(409, "booking_closed", "Booking for this trip is closed.");
      const existingIds = mockBookings
        .filter(
          (b) =>
            b.tripSlug === trip.slug &&
            b.status !== "cancelled" &&
            b.status !== "expired",
        )
        // A hold that has run out no longer keeps the traveller's place (WEB-57).
        .filter(
          (b) =>
            !(
              b.status === "held" &&
              b.holdExpiresAt !== null &&
              Date.parse(b.holdExpiresAt) <= Date.now()
            ),
        )
        .flatMap((b) => b.travellers.map((t) => t.idNumber));
      const duplicate = input.travellers.find((t) =>
        existingIds.includes(t.idNumber),
      );
      if (duplicate) {
        return fail(
          409,
          "duplicate_student",
          "This traveller is already booked on this trip. Don't pay again.",
          { idNumber: "Already booked on this trip." },
        );
      }
      // Kept in memory so the slip, review and pay steps find the new booking.
      const number = 10421 + mockBookings.length;
      const booking = buildMockBooking(trip, input, number);
      mockBookings.push(booking);
      return delay(booking);
    },
    byCode: (code) => {
      const booking = findBooking(code);
      return booking ? delay(booking) : notFound();
    },
    signSlip: (id, input) => {
      const booking = findBooking(id);
      if (!booking) return notFound();
      const toLocal = (phone: string) =>
        phone.replace(/[\s\-().]/g, "").replace(/^\+20/, "0");
      if (
        input.guardian &&
        toLocal(input.guardian.whatsapp) === toLocal(mockAccount.phone)
      ) {
        return fail(
          400,
          "invalid",
          "Check the highlighted fields and try again.",
          {
            "guardian.whatsapp": "Use a different number from your account's.",
          },
        );
      }
      // WEB-54: a trip that needs a guardian can't be signed by the booker alone.
      if (
        mockTrips.find((t) => t.slug === booking.tripSlug)?.requireGuardian &&
        !input.guardian
      ) {
        return fail(
          400,
          "invalid",
          "Check the highlighted fields and try again.",
          {
            "guardian.name": "Enter the guardian's full name.",
            "guardian.whatsapp": "Enter the guardian's WhatsApp number.",
          },
        );
      }
      return delay(signMockSlip(booking, input));
    },
    review: (id) => {
      const booking = findBooking(id);
      if (!booking) return notFound();
      const next = booking.installments.find((i) => i.status !== "paid");
      return delay({
        bookingId: booking.id,
        dueNow: next ? next.amount + next.lateFee : 0,
        total: booking.totals.total,
        discount: booking.totals.discount,
        lines: booking.installments.map((i) => ({
          label: i.label,
          amount: i.amount,
        })),
      });
    },
    pay: (id) =>
      findBooking(id)
        ? delay({
            paymentId: "pay_pending",
            redirectUrl: "/pay/pending?payment=pay_pending",
          })
        : notFound(),
    uploadDocument: (id, input) => {
      const booking = findBooking(id);
      if (!booking) return notFound();
      const doc: DocumentUpload = {
        id: `doc-${Date.now()}`,
        bookingId: booking.id,
        travellerId: input.travellerId,
        type: input.type,
        status: "submitted",
        deadline: booking.documents[0]?.deadline ?? null,
        front: null,
        back: null,
        rejection: null,
        submittedAt: new Date().toISOString(),
      };
      return delay(doc);
    },
    roomPick: (id, input) => {
      const booking = findBooking(id);
      if (!booking?.room) return notFound();
      const friend = booking.room.candidates.find(
        (c) => c.travellerId === input.friendTravellerId,
      );
      if (!friend)
        return fail(400, "invalid", "Pick a friend booked on the same trip.");
      return delay({ ...MOCK_ROOM_SCENARIOS.pending, pickedFriend: friend });
    },
  },

  payments: {
    status: (paymentId) => {
      if (paymentId === "pay_paid")
        return delay({
          status: "paid" as const,
          bookingCode: "TP-10421" as const,
        });
      if (paymentId === "pay_failed")
        return delay({ status: "failed" as const, bookingCode: null });
      return delay({ status: "pending" as const, bookingCode: null });
    },
  },

  sign: {
    get: (token) => {
      const session = signSession(token);
      return session ? delay(session) : notFound();
    },
    requestCode: (token) =>
      signSession(token) ? delay(undefined) : notFound(),
    submit: (token, input) => {
      const session = signSession(token);
      if (!session) return notFound();
      // WEB-121: a second signature changes nothing.
      if (session.alreadySigned) return delay(session);
      if (input.code === "000000") {
        return fail(400, "invalid_code", "That code is wrong or expired.", {
          code: "Check this code.",
        });
      }
      if (input.code === "999999") return tooManyTries();
      if (!/^\d{6}$/.test(input.code)) {
        return fail(400, "invalid_code", "That code is wrong or expired.", {
          code: "Check this code.",
        });
      }
      if (session.askIdLast4 && !/^\d{4}$/.test(input.idLast4 ?? "")) {
        return fail(
          400,
          "invalid",
          "Check the highlighted fields and try again.",
          {
            idLast4: "Enter the last 4 digits of your ID.",
          },
        );
      }
      signedTokens.add(token);
      // The booking that shared this link now has its guardian signature (unblocks Pay in mock mode).
      // Only the booking this link belongs to gets the guardian's signature (unblocks Pay in mock mode).
      const booking = bookingForToken(token);
      if (booking?.permission.guardian) {
        booking.permission.guardian.signedAt = new Date().toISOString();
        booking.permission.status = "signed";
        booking.permission.guardianShareUrl = null;
      }
      return delay({ ...session, alreadySigned: true });
    },
  },

  quotes: {
    get: (key) => (mockQuotes[key] ? delay(mockQuotes[key]) : notFound()),
    answer: (key, input) => {
      const quote = mockQuotes[key];
      if (!quote) return notFound();
      Object.assign(
        quote,
        input.answer === "approve"
          ? { status: "approved", schoolNote: null }
          : { status: "changes_requested", schoolNote: input.note },
      );
      return delay(quote);
    },
  },

  plan: {
    estimateRules: () => delay(mockEstimateRules),
    submit: (_input, { idempotencyKey }) => {
      // Same key again (double tap, retry after a lost response): the same request comes back.
      const existing = planRequestsByKey.get(idempotencyKey);
      if (existing) return delay({ requestId: existing });
      const requestId = `req-${planRequestsByKey.size + 1}-${idempotencyKey.slice(0, 8)}`;
      planRequestsByKey.set(idempotencyKey, requestId);
      return delay({ requestId });
    },
  },
};

export { MOCK_DOCUMENT_SCENARIOS, MOCK_ROOM_SCENARIOS } from "./data/bookings";
export { MOCK_SCHOOL_CODES } from "./data/trips";
