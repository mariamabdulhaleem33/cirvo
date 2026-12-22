import { z } from "zod";

export const STUDENT_COUNT_OPTIONS = [
  "1-20",
  "21-50",
  "51-100",
  "100+",
] as const;

export const signInSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(1, "Phone number is required.")
    .regex(/^\+?[0-9\s-]{8,18}$/, "Invalid phone number format."),
  password: z.string().min(1, "Password is required."),
});

export type SignInFormValues = z.infer<typeof signInSchema>;

const registerCompanyBaseSchema = z.object({
  company_name: z.string().trim().min(2, "Organization name is required."),
  name: z.string().trim().min(2, "Full name is required."),
  phone: z
    .string()
    .trim()
    .min(1, "Phone number is required.")
    .regex(/^\+?[0-9\s-]{8,18}$/, "Invalid phone number format."),
  student_count: z.enum(STUDENT_COUNT_OPTIONS, {
    error: "Invalid student count value.",
  }),
  password: z.string().min(8, "Password must be at least 8 characters."),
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