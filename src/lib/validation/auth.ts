import { z } from "zod";
import { egyptianPhoneSchema, emailSchema, passwordSchema } from "./common";

/** WEB-42: email and WhatsApp codes are 6 digits. Spaces are ignored. */
export const oneTimeCodeSchema = z
  .string()
  .transform((value) => value.replace(/\s/g, ""))
  .pipe(z.string().regex(/^\d{6}$/, "Enter the 6-digit code."));

/**
 * First step of forgot password: an email gets an email code,
 * a phone number (older phone-only accounts) gets a WhatsApp code.
 */
export const recoveryIdentifierSchema = z
  .string()
  .trim()
  .min(1, "Enter your email or phone.")
  .transform((value, ctx) => {
    if (value.includes("@")) {
      const email = emailSchema.safeParse(value);
      if (email.success) return { kind: "email" as const, value: email.data };
      ctx.addIssue({ code: "custom", message: "Enter a valid email." });
      return z.NEVER;
    }
    const phone = egyptianPhoneSchema.safeParse(value);
    if (phone.success) return { kind: "phone" as const, value: phone.data };
    ctx.addIssue({ code: "custom", message: "Enter your email, or a mobile number like 01xxxxxxxxx or +20." });
    return z.NEVER;
  });

export const newPasswordWithCodeSchema = z.object({
  code: oneTimeCodeSchema,
  password: passwordSchema,
});

/** WEB-43 */
export const changePasswordSchema = z.object({
  current: z.string().min(1, "Enter your current password."),
  password: passwordSchema,
});

export type RecoveryIdentifier = z.output<typeof recoveryIdentifierSchema>;
