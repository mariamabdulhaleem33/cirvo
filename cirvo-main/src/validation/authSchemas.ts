import { z } from "zod";

export const STUDENT_COUNT_OPTIONS = [
  "1-20",
  "21-50",
  "51-100",
  "100+",
] as const;

const phoneSchema = z
  .string()
  .trim()
  .min(1, "Phone number is required.")
  .regex(/^\+?[0-9\s-]{8,18}$/, "Invalid phone number format.");

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(255, "Password is too long.");

export const signInSchema = z.object({
  phone: phoneSchema,
  password: z.string().min(1, "Password is required."),
});

export type SignInFormValues = z.infer<typeof signInSchema>;

const registerCompanyBaseSchema = z.object({
  company_name: z.string().trim().min(2, "Organization name is required."),
  name: z.string().trim().min(2, "Full name is required."),
  phone: phoneSchema,
  student_count: z.enum(STUDENT_COUNT_OPTIONS, {
    error: "Invalid student count value.",
  }),
  password: passwordSchema,
  password_confirmation: z
    .string()
    .min(1, "Password confirmation is required."),
  terms: z.literal(true, {
    error: "You must accept the terms and conditions.",
  }),
});

export const registerCompanySchema = registerCompanyBaseSchema.refine(
  (data) => data.password === data.password_confirmation,
  {
    message: "Password confirmation does not match.",
    path: ["password_confirmation"],
  }
);

export type RegisterCompanyFormValues = z.infer<typeof registerCompanySchema>;

export const authFormSignInSchema = z.object({
  "phone-number": signInSchema.shape.phone,
  password: signInSchema.shape.password,
});

export const authFormRegisterSchema = z
  .object({
    "company-name": registerCompanyBaseSchema.shape.company_name,
    "full-name": registerCompanyBaseSchema.shape.name,
    "phone-number": registerCompanyBaseSchema.shape.phone,
    "number-of-students": registerCompanyBaseSchema.shape.student_count,
    password: registerCompanyBaseSchema.shape.password,
    "confirm-password": registerCompanyBaseSchema.shape.password_confirmation,
  })
  .refine((data) => data.password === data["confirm-password"], {
    message: "Password confirmation does not match.",
    path: ["confirm-password"],
  });

export const authFormForgotPasswordSchema = z.object({
  "phone-number": phoneSchema,
});

export const resetPasswordSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(4, "Verification code is required.")
      .max(6, "Verification code must be at most 6 digits.")
      .regex(/^\d+$/, "Verification code must contain digits only."),
    password: passwordSchema,
    password_confirmation: z
      .string()
      .min(1, "Password confirmation is required."),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: "Password confirmation does not match.",
    path: ["password_confirmation"],
  });

export const authFormResetPasswordSchema = z
  .object({
    otp: z
      .string()
      .trim()
      .min(1, "Verification code is required.")
      .length(6, "Verification code must be 6 digits.")
      .regex(/^\d+$/, "Verification code must contain digits only."),
    "new-password": passwordSchema,
    "confirm-password": z.string().min(1, "Please confirm your password."),
  })
  .refine((data) => data["new-password"] === data["confirm-password"], {
    message: "Passwords do not match.",
    path: ["confirm-password"],
  });

export type ForgotPasswordFormValues = z.infer<typeof authFormForgotPasswordSchema>;
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
export type AuthFormResetPasswordValues = z.infer<
  typeof authFormResetPasswordSchema
>;