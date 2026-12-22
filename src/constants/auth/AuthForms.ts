import type { AuthFormConfig, AuthFormKey } from "@/types/auth";

export const AUTH_FORMS_CONFIG: Record<AuthFormKey, AuthFormConfig> = {
  signin: {
    title: "Sign in",
    subtitle:
      "Students and companies sign in with their phone number and password.",
    submitLabel: "Sign in",
    showForgotPasswordLink: true,
    fields: [
      {
        name: "phone-number",
        label: "Phone number",
        type: "tel",
        placeholder: "XX XXX XXX XXXX",
      },
      {
        name: "password",
        label: "Password",
        type: "password",
        placeholder: "password",
      },
    ],
    footerText:
      "Students don’t register. Sign in with the account your company created for you.",
    footerLinkLabel: "Register your company",
    footerLinkTo: "/auth/register-company",
  },

  "register-company": {
    backLink: {
      label: "Back to sign in",
      to: "/auth/signin",
    },
    title: "Register your company",
    subtitle:
      "Send a request. Once an admin approves it, you can sign in and create accounts for your students.",
    submitLabel: "send request",
    showForgotPasswordLink: false,
    fields: [
      {
        name: "company-name",
        label: "Company name",
        type: "text",
        placeholder: "e.g. Masar Academy",
      },
      {
        name: "full-name",
        label: "Your full name",
        type: "text",
        placeholder: "your name",
      },
      {
        name: "phone-number",
        label: "Phone number",
        type: "tel",
        placeholder: "XX XXX XXX XXXX",
      },
      {
        name: "password",
        label: "Password",
        type: "password",
        placeholder: "Create a strong password",
      },
      {
        name: "confirm-password",
        label: "Confirm Password",
        type: "password",
        placeholder: "Re-enter your password",
      },
      {
        name: "number-of-students",
        label: "Number of students",
        type: "text",
        placeholder: "e.g. 100-150",
      },
    ],
  },

  "forgot-password": {
    backLink: {
      label: "Back to sign in",
      to: "/auth/signin",
    },
    title: "Reset your password",
    subtitle:
      "Enter the phone number on your account. We’ll text you a 4-digit code.",
    submitLabel: "Send code",
    fields: [
      {
        name: "phone-number",
        label: "Phone number",
        type: "tel",
        placeholder: "XX XXX XXX XXXX",
      },
    ],
  },

  "reset-password": {
    backLink: {
      label: "Change number",
      to: "/auth/forgot-password",
    },
    title: "Reset your password",
    subtitle:
      "Enter the 6-digit code we texted you and choose a new password.",
    submitLabel: "Verify",
    fields: [
      {
        name: "otp",
        type: "otp",
        otpLength: 6,
      },
      {
        name: "new-password",
        label: "New password",
        type: "password",
        placeholder: "At least 8 characters",
      },
      {
        name: "confirm-password",
        label: "Confirm password",
        type: "password",
        placeholder: "Re-enter your new password",
      },
    ],
  },
};

export const COUNTRY_CODES = [
  { code: "+20", flag: "🇪🇬", label: "Egypt (+20)" },
  { code: "+966", flag: "🇸🇦", label: "Saudi Arabia (+966)" },
  { code: "+971", flag: "🇦🇪", label: "UAE (+971)" },
];