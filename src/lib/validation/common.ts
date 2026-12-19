import { z } from "zod";

/** Egyptian mobile: 01xxxxxxxxx or +201xxxxxxxxx (WEB-40). */
export const egyptianPhoneSchema = z
  .string()
  .trim()
  .regex(/^(?:\+20|0)1[0125]\d{8}$/, "Enter a mobile number like 01xxxxxxxxx or +20.");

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
  instagram: z.string().trim().max(200).nullable(),
  gender: z.enum(["male", "female"], { message: "Choose one." }),
  password: passwordSchema,
});

export type SignInValues = z.infer<typeof signInSchema>;
export type SignUpValues = z.infer<typeof signUpSchema>;
