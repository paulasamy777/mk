import { z } from "zod";

/** Spaces, dashes, dots and brackets people type inside phone numbers. */
export function normalizePhone(value: string): string {
  return value.replace(/[\s\-().]/g, "");
}

/** Egyptian mobile: 01xxxxxxxxx or +201xxxxxxxxx (WEB-40). Spaces and dashes are ignored. */
export const egyptianPhoneSchema = z
  .string()
  .trim()
  .transform(normalizePhone)
  .pipe(z.string().regex(/^(?:\+20|0)1[0125]\d{8}$/, "Enter a mobile number like 01xxxxxxxxx or +20."));

/** Same number written either way (010… vs +2010…), for "must differ" checks (WEB-54). */
export function samePhone(a: string, b: string): boolean {
  const local = (value: string) => normalizePhone(value).replace(/^\+20/, "0");
  return local(a) !== "" && local(a) === local(b);
}

/**
 * WEB-40: Instagram is optional, a handle ("@name" or "name") or a profile URL.
 * Empty input becomes null.
 */
export const instagramSchema = z
  .string()
  .trim()
  .max(200, "Keep it under 200 characters.")
  .transform((value) => (value === "" ? null : value))
  .refine(
    (value) =>
      value === null ||
      /^@?[A-Za-z0-9._]{1,30}$/.test(value) ||
      /^(https?:\/\/)?(www\.)?instagram\.com\/[A-Za-z0-9._]{1,30}\/?(\?.*)?$/i.test(value),
    "Enter your Instagram handle (like @name) or profile link.",
  );

export const emailSchema = z.string().trim().email("Enter a valid email.");

export const passwordSchema = z.string().min(8, "Use at least 8 characters.");

export const signInSchema = z.object({
  identifier: z.string().trim().min(1, "Enter your email or phone."),
  password: z.string().min(1, "Enter your password."),
});

export const signUpSchema = z.object({
  firstName: z.string().trim().min(1, "Enter your first name."),
  lastName: z.string().trim().min(1, "Enter your last name."),
  email: emailSchema,
  phone: egyptianPhoneSchema,
  instagram: instagramSchema,
  gender: z.enum(["male", "female"], { message: "Choose one." }),
  password: passwordSchema,
});

/** WEB-43: the same details without the password. */
export const profileSchema = signUpSchema.omit({ password: true });

export type SignInValues = z.infer<typeof signInSchema>;
export type SignUpValues = z.infer<typeof signUpSchema>;
export type SignUpFormValues = z.input<typeof signUpSchema>;
