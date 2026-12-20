import { z } from "zod";
import { egyptianPhoneSchema, emailSchema, samePhone } from "./common";

/** Today as YYYY-MM-DD in Cairo time, for date-of-birth checks. */
function cairoToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo" }).format(new Date());
}

/** "2020-02-31" has the right shape but is not a day on the calendar. */
function isRealDate(value: string): boolean {
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

const schoolRefSchema = z.object({ id: z.string(), name: z.string() });

/** WEB-50 step 1, the fields every traveller has. */
const travellerBaseSchema = z.object({
  draftId: z.string(),
  fullName: z
    .string()
    .trim()
    .min(1, "Enter the full name as on the ID.")
    .refine((value) => value.split(/\s+/).length >= 2, "Enter the full name as on the ID, at least two names."),
  dateOfBirth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter the date of birth.")
    .refine(isRealDate, "Check the date of birth.")
    .refine((value) => value < cairoToday(), "Check the date of birth."),
  gender: z.enum(["male", "female"], { message: "Choose one." }),
  nationality: z.string().trim().min(1, "Enter the nationality."),
  idType: z.enum(["national_id", "passport"], { message: "Choose one." }),
  idNumber: z
    .string()
    .trim()
    .transform((value) => value.replace(/\s/g, "")),
  email: emailSchema,
  school: schoolRefSchema.nullable(),
  grade: z.string().trim().nullable(),
});

/** A traveller as typed in the form: choices may still be empty. */
export type TravellerInput = Omit<z.input<typeof travellerBaseSchema>, "gender" | "idType"> & {
  gender: string;
  idType: string;
};

/**
 * Errors for one traveller, keyed by field. Cross-field rules (ID format by type, school and grade
 * on school trips) run even when other fields are wrong, so every error shows at once.
 */
export function travellerErrors(traveller: TravellerInput, schoolTrip: boolean): Record<string, string> {
  const errors: Record<string, string> = {};
  const parsed = travellerBaseSchema.safeParse(traveller);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = issue.path.map(String).join(".");
      if (!(key in errors)) errors[key] = issue.message;
    }
  }
  const idNumber = traveller.idNumber.replace(/\s/g, "");
  if (!errors.idNumber) {
    if (traveller.idType === "national_id" && !/^\d{14}$/.test(idNumber)) {
      errors.idNumber = "National ID numbers have 14 digits.";
    } else if (traveller.idType === "passport" && !/^[A-Za-z0-9]{6,9}$/.test(idNumber)) {
      errors.idNumber = "Check the passport number.";
    }
  }
  if (schoolTrip && !traveller.school) errors.school = "Use the school link or code to book this trip.";
  if (schoolTrip && !traveller.grade) errors.grade = "Choose the grade.";
  return errors;
}

/** WEB-52 step 2: quick choices are stored as text; "None" is the default. */
export const healthSchema = z.object({
  dietary: z.string().trim().min(1, "Tell us the food needs."),
  medical: z.string().trim().min(1, "Tell us about the condition or allergy."),
  specialRequests: z.string().trim().max(500, "Keep it under 500 characters."),
});

export const emergencyContactSchema = z.object({
  name: z.string().trim().min(1, "Enter the contact's name."),
  mobile: egyptianPhoneSchema,
});

/** WEB-53: the typed signature is a full name. */
export const signatureNameSchema = z
  .string()
  .trim()
  .min(1, "Type your full name to sign.")
  .refine((value) => value.split(/\s+/).length >= 2, "Type your full name, at least two names.");

/** WEB-54: guardian name and WhatsApp. The "must differ from the account" rule needs the account phone. */
export function guardianSchema(accountPhone: string | null) {
  return z
    .object({
      name: z.string().trim().min(1, "Enter the guardian's full name."),
      whatsapp: egyptianPhoneSchema,
    })
    .refine((value) => !accountPhone || !samePhone(value.whatsapp, accountPhone), {
      path: ["whatsapp"],
      message: "Use a different number from your account's.",
    });
}
