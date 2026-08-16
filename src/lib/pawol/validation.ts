import { z } from "zod";

/** Stricter than the browser default: requires a real domain with a TLD. */
const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

export const nameSchema = z
  .string()
  .trim()
  .min(2, { message: "Please enter your name (at least 2 characters)." })
  .max(60, { message: "Name must be less than 60 characters." })
  .regex(/^[\p{L}\p{M}][\p{L}\p{M}\s'’-]*$/u, {
    message: "Name can only contain letters, spaces, apostrophes and hyphens.",
  });

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(5, { message: "Please enter a valid email address." })
  .max(254, { message: "Email must be less than 254 characters." })
  .regex(EMAIL_RE, { message: "That email address is not valid. Example: name@email.com" });

export const passwordSchema = z
  .string()
  .min(8, { message: "Password must be at least 8 characters." })
  .max(72, { message: "Password must be less than 72 characters." })
  .regex(/[A-Za-z]/, { message: "Password must contain at least one letter." })
  .regex(/[0-9]/, { message: "Password must contain at least one number." });

export const signUpSchema = z.object({
  firstName: nameSchema,
  lastName: nameSchema,
  email: emailSchema,
  password: passwordSchema,
});

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, { message: "Please enter your password." }).max(72),
});

export type FieldErrors = Partial<Record<"firstName" | "lastName" | "email" | "password", string>>;

export function collectErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as keyof FieldErrors | undefined;
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}
