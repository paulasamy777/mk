import { describe, expect, it } from "vitest";
import { mockApi } from "./mock";
import {
  estimateRulesSchema,
  quoteSchema,
  siteContentSchema,
  tripListSchema,
  tripSchema,
} from "./schemas";

/**
 * The mock must return exactly what the real API is expected to return (SRS 7.2, ENG-13), or
 * the site would work in development and break in production. These tests run every mock
 * response through the same zod schemas the HTTP client uses.
 */
describe("mock API matches the response schemas", () => {
  it("GET /site", async () => {
    expect(siteContentSchema.safeParse(await mockApi.site.get()).success).toBe(
      true,
    );
  });

  it("GET /trips and GET /trips/:slug for every trip", async () => {
    const list = await mockApi.trips.list({ school: "RIVERSIDE27" });
    expect(tripListSchema.safeParse(list).success).toBe(true);
    for (const summary of list) {
      const result = tripSchema.safeParse(
        await mockApi.trips.get(summary.slug),
      );
      expect(result.success, summary.slug).toBe(true);
    }
  });

  it("estimate rules", async () => {
    expect(
      estimateRulesSchema.safeParse(await mockApi.plan.estimateRules()).success,
    ).toBe(true);
  });

  it("a quote for a school", async () => {
    expect(
      quoteSchema.safeParse(await mockApi.quotes.get("demo-quote")).success,
    ).toBe(true);
    await expect(mockApi.quotes.get("nope")).rejects.toMatchObject({
      status: 404,
    });
  });

  it("rejects float money and impossible discounts", async () => {
    const trip = await mockApi.trips.get("sokhna-sea-days");
    expect(tripSchema.safeParse(trip).success).toBe(true);
    expect(
      tripSchema.safeParse({ ...trip, price: trip.price + 0.5 }).success,
    ).toBe(false);
    const percent = {
      ...trip,
      discounts: {
        ...trip.discounts,
        payInFull: { kind: "percent", value: 150 },
      },
    };
    expect(tripSchema.safeParse(percent).success).toBe(false);
    const fixed = {
      ...trip,
      discounts: {
        ...trip.discounts,
        payInFull: { kind: "fixed", value: 99.5 },
      },
    };
    expect(tripSchema.safeParse(fixed).success).toBe(false);
  });
});

describe("school codes (WEB-22, WEB-25)", () => {
  it("hides school-only trips until the code is used", async () => {
    const publicList = await mockApi.trips.list();
    expect(publicList.every((t) => t.visibility === "public")).toBe(true);
    const unlocked = await mockApi.trips.list({ school: "RIVERSIDE27" });
    expect(unlocked.some((t) => t.visibility === "school")).toBe(true);
  });

  it("resolves a valid code and rejects a wrong one", async () => {
    await expect(
      mockApi.trips.resolveCode("riverside27"),
    ).resolves.toMatchObject({ schoolId: "sch-riverside" });
    await expect(mockApi.trips.resolveCode("NOPE")).rejects.toMatchObject({
      status: 404,
    });
  });
});

describe("POST /plan-requests idempotency", () => {
  it("returns the same request for the same key", async () => {
    const input = {
      school: "Test",
      destinationId: "fayoum",
      customDestination: null,
      preferredMonth: "not_sure",
      days: 1,
      groupSize: 30,
      teachers: 4,
      grades: "Grade 10",
      budgetPerStudent: null,
      extraIds: [],
      contact: {
        name: "A B",
        role: "Teacher",
        email: "a@example.com",
        phone: "01012345678",
      },
      notes: "",
    };
    const first = await mockApi.plan.submit(input, {
      idempotencyKey: "11111111-1111-4111-8111-111111111111",
    });
    const again = await mockApi.plan.submit(input, {
      idempotencyKey: "11111111-1111-4111-8111-111111111111",
    });
    const other = await mockApi.plan.submit(input, {
      idempotencyKey: "22222222-2222-4222-8222-222222222222",
    });
    expect(again.requestId).toBe(first.requestId);
    expect(other.requestId).not.toBe(first.requestId);
  });
});
