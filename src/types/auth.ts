export type UserRole = "admin" | "mentor" | "student";

export interface AuthState {
  isAuthenticated: boolean;
  role: UserRole | null;
  token: string | null;
}

// Auth Forms Types

export type AuthFormKey =
  | "signin"
  | "register-company"
  | "forgot-password"
  | "reset-password";

export interface AuthFieldConfig {
  name: string;
  label?: string;
  type: "text" | "email" | "password" | "tel" | "otp";
  placeholder?: string;
  otpLength?: number;
}

export interface AuthFormConfig {
  backLink?: {
    label: string;
    to?: string;
  };
  title: string;
  subtitle: string;
  submitLabel: string;
  fields: AuthFieldConfig[];
  showForgotPasswordLink?: boolean;
  footerText?: string;
  footerLinkLabel?: string;
  footerLinkTo?: string;
}

export interface FieldProps {
  field: AuthFieldConfig;
  value: string;
  onChange: (name: string, value: string) => void;
}