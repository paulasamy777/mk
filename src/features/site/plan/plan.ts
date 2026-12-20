import { z } from "zod";
import { CAIRO_TIME_ZONE } from "@/lib/format";
import type { Destination, EstimateInput, EstimateRule } from "@/types";
import { SOMEWHERE_ELSE } from "@/types";
import type { PlanDraft, PlanStep } from "./planStore";

/**
 * Pure helpers for Plan a Trip (WEB-100..105): step validation, labels and summaries.
 */

export const PLAN_STEPS: Array<{ step: PlanStep; title: string }> = [
  { step: 1, title: "Your school" },
  { step: 2, title: "Where and when" },
  { step: 3, title: "Group size" },
  { step: 4, title: "Budget and extras" },
  { step: 5, title: "Your details" },
];

export const NOT_SURE_MONTH = "not_sure";

export const DURATION_OPTIONS = [
  { value: 1, label: "Day trip" },
  { value: 2, label: "2 days" },
  { value: 3, label: "3 days" },
  { value: 4, label: "4 days or more" },
] as const;

export const GRADE_OPTIONS = ["Grade 9", "Grade 10", "Grade 11", "Grade 12", "Mixed"] as const;

export const STUDENTS_MIN = 1;
export const STUDENTS_MAX = 500;
export const TEACHERS_MAX = 60;

export interface MonthOption {
  value: string;
  label: string;
}

/**
 * The next `count` months starting with the current Cairo month, plus "Not sure yet".
 * Computed on the server and passed down so the options never differ between server and browser.
 */
export function upcomingMonths(now: Date, count = 6): MonthOption[] {
  const parts = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", timeZone: CAIRO_TIME_ZONE })
    .format(now)
    .split("-");
  const year = Number(parts[0]);
  const month = Number(parts[1]) - 1;
  const short = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });
  const options: MonthOption[] = [];
  for (let i = 0; i < count; i += 1) {
    const d = new Date(Date.UTC(year, month + i, 1));
    const label = short.format(d);
    options.push({
      value: `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`,
      // Show the year when the list runs into a new year, so "Jan" is never ambiguous.
      label: d.getUTCFullYear() !== year ? `${label} ${d.getUTCFullYear()}` : label,
    });
  }
  options.push({ value: NOT_SURE_MONTH, label: "Not sure yet" });
  return options;
}

export const schoolStepSchema = z.object({
  schoolName: z.string().trim().min(2, "Enter your school's name.").max(120, "Keep it under 120 characters."),
  schoolArea: z.string().trim().max(80, "Keep it under 80 characters."),
});

export const whereWhenStepSchema = z
  .object({
    destinationId: z.string({ message: "Pick a destination." }).min(1, "Pick a destination."),
    customDestination: z.string().trim().max(120, "Keep it under 120 characters."),
    month: z.string({ message: "Pick a month." }).min(1, "Pick a month."),
    days: z.number({ message: "Pick how long." }).int().min(1),
  })
  .refine((v) => v.destinationId !== SOMEWHERE_ELSE || v.customDestination.length >= 2, {
    path: ["customDestination"],
    message: "Tell us where you'd like to go.",
  });

export const groupStepSchema = z.object({
  students: z
    .number({ message: "Enter the number of students." })
    .int("Use a whole number.")
    .min(STUDENTS_MIN, "At least 1 student.")
    .max(STUDENTS_MAX, `For more than ${STUDENTS_MAX} students, tell us in your details.`),
  teachers: z
    .number({ message: "Enter the number of teachers, or 0." })
    .int("Use a whole number.")
    .min(0, "Enter the number of teachers, or 0.")
    .max(TEACHERS_MAX, `Up to ${TEACHERS_MAX} teachers.`),
  grade: z.string({ message: "Pick a grade." }).min(1, "Pick a grade."),
});

export type FieldErrors = Partial<Record<keyof PlanDraft, string>>;

/** Runs a step's schema and returns the first error per field (shown inline, UX-13). */
export function validate(schema: z.ZodType, values: unknown): FieldErrors {
  const result = schema.safeParse(values);
  if (result.success) return {};
  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] as keyof PlanDraft | undefined;
    if (key && !errors[key]) errors[key] = issue.message;
  }
  return errors;
}

export function destinationLabel(draft: PlanDraft, destinations: Destination[]): string | null {
  if (!draft.destinationId) return null;
  if (draft.destinationId === SOMEWHERE_ELSE) return draft.customDestination.trim() || "Somewhere else";
  return destinations.find((d) => d.id === draft.destinationId)?.name ?? null;
}

export function monthLabel(month: string | null, months: MonthOption[]): string | null {
  if (!month) return null;
  if (month === NOT_SURE_MONTH) return "Month not set";
  const option = months.find((m) => m.value === month);
  if (option) return option.label;
  return new Intl.DateTimeFormat("en-GB", { month: "long", timeZone: "UTC" }).format(new Date(`${month}-01T00:00:00Z`));
}

export function durationLabel(days: number | null): string | null {
  if (!days) return null;
  return DURATION_OPTIONS.find((d) => d.value === days)?.label ?? `${days} days`;
}

/** One-line summaries under finished steps ("Fayoum · Mar · 3 days"). */
export function stepSummary(step: PlanStep, draft: PlanDraft, destinations: Destination[], months: MonthOption[]): string {
  switch (step) {
    case 1:
      return [draft.schoolName.trim(), draft.schoolArea.trim()].filter(Boolean).join(" · ");
    case 2:
      return [destinationLabel(draft, destinations), monthLabel(draft.month, months), durationLabel(draft.days)]
        .filter(Boolean)
        .join(" · ");
    case 3:
      return groupLabel(draft) + (draft.grade ? ` · ${draft.grade}` : "");
    case 4:
      return draft.budgetPerStudent ? `Budget EGP ${draft.budgetPerStudent} per student` : "No budget set";
    case 5:
      return draft.contactName.trim();
  }
}

export function groupLabel(draft: Pick<PlanDraft, "students" | "teachers">): string {
  const students = `${draft.students} ${draft.students === 1 ? "student" : "students"}`;
  if (draft.teachers <= 0) return students;
  return `${students}, ${draft.teachers} ${draft.teachers === 1 ? "teacher" : "teachers"}`;
}

/** The estimate input from the draft, or null until a destination and length are picked. */
export function estimateInput(draft: PlanDraft): EstimateInput | null {
  if (!draft.destinationId) return null;
  // "Somewhere else" is always priced on request, so it needs no trip length to say so.
  if (draft.destinationId === SOMEWHERE_ELSE) {
    return { destinationId: SOMEWHERE_ELSE, days: draft.days ?? 1, groupSize: 1, extraIds: [] };
  }
  if (!draft.days || !Number.isInteger(draft.students) || draft.students < 1) return null;
  return {
    destinationId: draft.destinationId,
    days: draft.days,
    groupSize: draft.students,
    extraIds: draft.extraIds,
  };
}

/** Extras offered for the picked destination (from the dashboard's estimate rules). */
export function extrasFor(rules: EstimateRule[], destinationId: string | null): EstimateRule["extras"] {
  if (!destinationId) return [];
  return rules.find((r) => r.destinationId === destinationId)?.extras ?? [];
}
