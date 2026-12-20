import { z } from "zod";
import { oneTimeCodeSchema } from "./auth";

/** WEB-120 guardian signature. The last 4 ID digits are only required when the trip asks for them. */
export function guardianSignSchema(askIdLast4: boolean) {
  return z.object({
    code: oneTimeCodeSchema,
    fullName: z
      .string()
      .trim()
      .min(1, "Type your full name to sign.")
      .refine((value) => value.split(/\s+/).length >= 2, "Type your full name, at least two names."),
    relation: z.enum(["parent", "legal_guardian"], { message: "Choose one." }),
    idLast4: askIdLast4
      ? z
          .string()
          .trim()
          .regex(/^\d{4}$/, "Enter the last 4 digits of your ID.")
      : z.null(),
  });
}
