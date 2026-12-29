import { describe, expect, it } from "vitest";
import { SOMEWHERE_ELSE } from "@/types";
import { keyForPayload, newIdempotencyKey } from "./idempotency";
import {
  budgetGroupTotalHint,
  budgetStepSchema,
  buildPlanRequest,
  detailsStepSchema,
  estimateInput,
  upcomingMonths,
  validate,
  whereWhenStepSchema,
} from "./plan";
import { initialPlanDraft, type PlanDraft } from "./planStore";

const draft: PlanDraft = {
  ...initialPlanDraft,
  schoolName: "Nile Valley School",
  schoolArea: "Maadi",
  destinationId: "fayoum",
  month: "2027-03",
  days: 2,
  students: 45,
  teachers: 3,
  grade: "Grade 11",
  budgetPerStudent: "6500",
  extraIds: ["extra-quad"],
  contactName: "Mona Adel",
  contactRole: "Teacher",
  contactEmail: "mona@example.com",
  contactPhone: "010 1234 5678",
};

describe("Plan a Trip request body (WEB-103)", () => {
  it("sends the budget as integer piastres per student", () => {
    expect(buildPlanRequest(draft).budgetPerStudent).toBe(650_000);
  });

  it("sends null when no budget was given", () => {
    expect(
      buildPlanRequest({ ...draft, budgetPerStudent: "" }).budgetPerStudent,
    ).toBeNull();
  });

  it('sends "Somewhere else" as a null destination plus the typed place, without extras', () => {
    const body = buildPlanRequest({
      ...draft,
      destinationId: SOMEWHERE_ELSE,
      customDestination: " Siwa ",
    });
    expect(body.destinationId).toBeNull();
    expect(body.customDestination).toBe("Siwa");
    expect(body.extraIds).toEqual([]);
  });

  it("sends teachers and grade as their own fields", () => {
    expect(buildPlanRequest(draft)).toMatchObject({
      teachers: 3,
      grades: "Grade 11",
    });
  });
});

describe("budget helper (EGP per student)", () => {
  it("shows the group total the per-student budget adds up to", () => {
    expect(budgetGroupTotalHint(draft)).toBe(
      "Per student. About EGP 292,500 in total for 45 students.",
    );
  });
  it("stays quiet without a valid budget", () => {
    expect(budgetGroupTotalHint({ ...draft, budgetPerStudent: "" })).toBeNull();
    expect(
      budgetGroupTotalHint({ ...draft, budgetPerStudent: "0" }),
    ).toBeNull();
  });
  it("accepts only whole pounds", () => {
    expect(
      validate(budgetStepSchema, { budgetPerStudent: "12.5" }),
    ).toHaveProperty("budgetPerStudent");
    expect(validate(budgetStepSchema, { budgetPerStudent: "" })).toEqual({});
  });
});

describe("step validation", () => {
  it('needs a place when "Somewhere else" is picked (WEB-102)', () => {
    const errors = validate(whereWhenStepSchema, {
      ...draft,
      destinationId: SOMEWHERE_ELSE,
      customDestination: "",
    });
    expect(errors.customDestination).toBe("Tell us where you'd like to go.");
  });
  it("accepts an Egyptian mobile with spaces", () => {
    expect(validate(detailsStepSchema, draft)).toEqual({});
    expect(
      validate(detailsStepSchema, { ...draft, contactPhone: "12345" }),
    ).toHaveProperty("contactPhone");
  });
  it("prices Somewhere else on request without needing a group size", () => {
    expect(
      estimateInput({ ...draft, destinationId: SOMEWHERE_ELSE, days: null }),
    ).toMatchObject({ destinationId: SOMEWHERE_ELSE });
  });
});

describe("month options", () => {
  it("starts at the current Cairo month and ends with Not sure yet", () => {
    // 31 Dec 23:30 UTC is already 1 Jan in Cairo.
    const months = upcomingMonths(new Date("2026-12-31T23:30:00Z"), 3);
    expect(months.map((m) => m.value)).toEqual([
      "2027-01",
      "2027-02",
      "2027-03",
      "not_sure",
    ]);
  });
});

describe("duplicate-submit protection (Idempotency-Key)", () => {
  it("makes RFC 4122 v4 UUIDs", () => {
    expect(newIdempotencyKey()).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
  });
  it("reuses the key while the answers are the same", () => {
    const first = keyForPayload(null, buildPlanRequest(draft));
    expect(keyForPayload(first, buildPlanRequest(draft)).key).toBe(first.key);
  });
  it("makes a new key once an answer changes", () => {
    const first = keyForPayload(null, buildPlanRequest(draft));
    expect(
      keyForPayload(first, buildPlanRequest({ ...draft, students: 46 })).key,
    ).not.toBe(first.key);
  });
});
