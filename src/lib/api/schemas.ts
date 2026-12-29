import { z } from "zod";
import type {
  EstimateRules,
  Quote,
  SiteContent,
  Trip,
  TripSummary,
} from "@/types";

/**
 * Runtime schemas for the public API responses the website renders (SRS 7.2).
 *
 * TypeScript types disappear at runtime, so a backend change (a renamed field, a price sent as
 * a float) would otherwise flow straight into the UI. The HTTP client parses every public
 * response with these schemas and turns a mismatch into a normal ApiError, so pages show their
 * Error State instead of crashing or rendering wrong numbers.
 *
 * Each schema is checked against its TypeScript type at the bottom of this file, so the two
 * can never drift apart silently.
 */

/** Integer piastres (PAY-02). A float or a negative amount is a contract break. */
const piastres = z.number().int().nonnegative();
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const isoDateTime = z.string().min(10);

const imageRef = z.object({ src: z.string().nullable(), alt: z.string() });
const destination = z.object({
  id: z.string(),
  name: z.string(),
  image: imageRef,
});
const schoolRef = z.object({ id: z.string(), name: z.string() });

const seats = z.object({
  soldOut: z.boolean(),
  showSpotsLeft: z.boolean(),
  left: z.number().int().nullable(),
});

export const tripSummarySchema = z.object({
  id: z.string(),
  slug: z.string().min(1),
  name: z.string(),
  destination,
  coverImage: imageRef,
  startDate: isoDate,
  endDate: isoDate,
  visibility: z.enum(["public", "school"]),
  school: schoolRef.nullable(),
  bookingState: z.enum(["open", "closing_soon", "closed", "sold_out"]),
  price: piastres,
  priceUnit: z.enum(["per_student", "per_person"]),
  bookingDeadline: isoDateTime,
  seats,
});

/** Fixed discounts are integer piastres; percentages are 0..100, so a price can never go negative. */
const discountRule = z
  .object({
    kind: z.enum(["percent", "fixed"]),
    value: z.number().nonnegative(),
  })
  .refine(
    (rule) =>
      rule.kind === "fixed" ? Number.isInteger(rule.value) : rule.value <= 100,
    {
      message:
        "Fixed discounts are integer piastres; percentages are at most 100.",
    },
  );

const lateFee = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("none") }),
  z.object({
    kind: z.literal("fixed"),
    amount: piastres,
    graceDays: z.number().int(),
  }),
  z.object({
    kind: z.literal("percentage"),
    percent: z.number(),
    graceDays: z.number().int(),
    cap: piastres.nullable(),
  }),
  z.object({
    kind: z.literal("growing"),
    initial: piastres,
    amount: piastres,
    per: z.enum(["day", "week"]),
    graceDays: z.number().int(),
    cap: piastres.nullable(),
  }),
]);

const termsFile = z.object({ version: z.string(), url: z.string() });

export const tripSchema = tripSummarySchema.extend({
  status: z.enum(["draft", "published", "archived"]),
  summary: z.string(),
  paymentOptions: z.object({ payInFull: z.boolean(), deposit: z.boolean() }),
  plans: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      deposit: piastres,
      installments: z.array(
        z.object({ label: z.string(), amount: piastres, dueDate: isoDate }),
      ),
    }),
  ),
  lateFee,
  cancellationTiers: z.array(
    z.object({
      minDaysBeforeDeparture: z.number().int(),
      refundPercent: z.number().min(0).max(100),
    }),
  ),
  discounts: z.object({
    payInFull: discountRule.nullable(),
    sibling: z
      .object({
        kind: z.enum(["percent", "fixed"]),
        value: z.number().nonnegative(),
        stacksWithPayInFull: z.boolean(),
      })
      .refine(
        (rule) =>
          rule.kind === "fixed"
            ? Number.isInteger(rule.value)
            : rule.value <= 100,
        {
          message:
            "Fixed discounts are integer piastres; percentages are at most 100.",
        },
      )
      .nullable(),
  }),
  addons: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      description: z.string().optional(),
      price: piastres,
    }),
  ),
  itinerary: z.array(
    z.object({
      day: z.number().int().positive(),
      title: z.string(),
      description: z.string(),
      meals: z.array(z.enum(["breakfast", "lunch", "dinner"])),
      overnight: z.string().nullable(),
    }),
  ),
  transportAndStay: z.array(z.string()),
  included: z.array(z.string()),
  notIncluded: z.array(z.string()),
  importantInfo: z.array(z.string()),
  updates: z.array(
    z.object({
      id: z.string(),
      postedAt: isoDateTime,
      title: z.string(),
      body: z.string(),
    }),
  ),
  requireGuardian: z.boolean(),
  terms: z.object({
    agency: termsFile.nullable(),
    school: termsFile.nullable(),
  }),
  documents: z.object({
    required: z.boolean(),
    deadline: isoDateTime.nullable(),
  }),
  roomWithFriend: z.object({
    enabled: z.boolean(),
    opensAt: isoDateTime.nullable(),
    closesAt: isoDateTime.nullable(),
    peerLimit: z.number().int(),
    closedByAdmin: z.boolean(),
  }),
});

export const tripListSchema = z.array(tripSummarySchema);

export const resolveCodeSchema = z.object({
  slug: z.string(),
  schoolId: z.string(),
  schoolName: z.string(),
});

const faqEntries = z.array(
  z.object({ id: z.string(), question: z.string(), answer: z.string() }),
);

export const siteContentSchema = z.object({
  contactLine: z.string(),
  online: z.boolean(),
  whatsappUrl: z.string().nullable(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  social: z.object({
    instagram: z.string().nullable(),
    tiktok: z.string().nullable(),
  }),
  homeStats: z.array(z.object({ label: z.string(), value: z.string() })),
  partnerSchools: z.array(schoolRef),
  destinations: z.array(destination),
  gallery: z.array(imageRef),
  films: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      thumbnail: imageRef,
      url: z.string(),
    }),
  ),
  faq: z.object({
    parents: faqEntries,
    schools: faqEntries,
    students: faqEntries,
  }),
  wallet: z.object({ apple: z.boolean(), google: z.boolean() }),
});

const count = z.number().int().nonnegative();

export const estimateRulesSchema = z.object({
  rules: z.array(
    z.object({
      id: z.string(),
      destinationId: z.string(),
      destinationName: z.string(),
      days: count,
      minSize: count.nullable(),
      maxSize: count.nullable(),
      price: piastres,
    }),
  ),
  adjustments: z.object({
    under30: z.number(),
    over80: z.number(),
    peak: z.number(),
    peakMonths: z.array(z.number().int().min(1).max(12)),
    range: z.number().min(0).max(100),
  }),
  extras: z.array(
    z.object({ id: z.string(), name: z.string(), perStudent: piastres }),
  ),
});

export const quoteSchema = z.object({
  schoolName: z.string(),
  contactName: z.string(),
  destination: z.string(),
  version: count,
  status: z.enum(["sent", "changes_requested", "approved"]),
  pricePerStudent: piastres,
  students: count,
  freeTeacherSeats: count,
  total: piastres,
  validUntil: isoDate,
  isOver: z.boolean(),
  installments: z.array(
    z.object({
      label: z.string(),
      dueDate: isoDate.nullable(),
      amount: piastres,
    }),
  ),
  extras: z.array(z.object({ name: z.string(), price: piastres })),
  days: z.array(
    z.object({
      title: z.string(),
      stops: z.array(z.string()),
      meals: z.array(z.enum(["breakfast", "lunch", "dinner"])),
      overnight: z.string().nullable(),
    }),
  ),
  schoolNote: z.string().nullable(),
});

export const planSubmitResponseSchema = z.object({
  requestId: z.string().min(1),
});

// Compile-time guard: each schema's output must be assignable to the shared type (and back).
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
const contractChecks: [
  Same<z.infer<typeof tripSummarySchema>, TripSummary>,
  Same<z.infer<typeof tripSchema>, Trip>,
  Same<z.infer<typeof siteContentSchema>, SiteContent>,
  Same<z.infer<typeof estimateRulesSchema>, EstimateRules>,
  Same<z.infer<typeof quoteSchema>, Quote>,
] = [true, true, true, true, true];
void contractChecks;
