import type { AuthFormConfig, AuthFormKey } from "@/types/auth";

export const AUTH_FORMS_CONFIG: Record<
  AuthFormKey,
  { en: AuthFormConfig; ar: AuthFormConfig }
> = {
  signin: {
    en: {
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
    ar: {
      title: "تسجيل الدخول",
      subtitle: "يسجّل الطلاب والشركات دخولهم برقم الهاتف وكلمة المرور.",
      submitLabel: "تسجيل الدخول",
      showForgotPasswordLink: true,
      fields: [
        {
          name: "phone-number",
          label: "رقم الموبايل",
          type: "tel",
          placeholder: "XX XXX XXX XXXX",
        },
        {
          name: "password",
          label: "كلمة المرور",
          type: "password",
          placeholder: "كلمة المرور",
        },
      ],
      footerText:
        "الطلاب لا يسجّلون بأنفسهم. سجّل دخولك بالحساب الذي أنشأته لك شركتك.",
      footerLinkLabel: "سجل شركتك",
      footerLinkTo: "/auth/register-company",
    },
  },

  "register-company": {
    en: {
      backLink: {
        label: "Back to sign in",
        to: "/auth/signin",
      },
      title: "Register your company",
      subtitle:
        "Send a request. Once an admin approves it, you can sign in and create accounts for your students.",
      submitLabel: "Send request",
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
    ar: {
      backLink: {
        label: "العودة لتسجيل الدخول",
        to: "/auth/signin",
      },
      title: "سجل شركتك",
      subtitle:
        "أرسل طلبًا. وبعد الموافقة عليه، يمكنك تسجيل الدخول وإنشاء حسابات لطلابك.",
      submitLabel: "ابعت الطلب",
      showForgotPasswordLink: false,
      fields: [
        {
          name: "company-name",
          label: "اسم الشركة",
          type: "text",
          placeholder: "مثال: أكاديمية مسار",
        },
        {
          name: "full-name",
          label: "اسمك بالكامل",
          type: "text",
          placeholder: "اسمك",
        },
        {
          name: "phone-number",
          label: "رقم الموبايل",
          type: "tel",
          placeholder: "XX XXX XXX XXXX",
        },
        {
          name: "password",
          label: "كلمة المرور",
          type: "password",
          placeholder: "أنشئ كلمة مرور قوية",
        },
        {
          name: "confirm-password",
          label: "تأكيد كلمة المرور",
          type: "password",
          placeholder: "أعد إدخال كلمة المرور",
        },
        {
          name: "number-of-students",
          label: "عدد الطلاب",
          type: "text",
          placeholder: "مثال: 100-150",
        },
      ],
    },
  },

  "forgot-password": {
    en: {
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
    ar: {
      backLink: {
        label: "العودة لتسجيل الدخول",
        to: "/auth/signin",
      },
      title: "إعادة تعيين كلمة المرور",
      subtitle: "ادخل رقم الموبايل المسجل في حسابك. هنبعتلك كود من 4 أرقام.",
      submitLabel: "ابعت الكود",
      fields: [
        {
          name: "phone-number",
          label: "رقم الموبايل",
          type: "tel",
          placeholder: "XX XXX XXX XXXX",
        },
      ],
    },
  },

  "reset-password": {
    en: {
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
    ar: {
      backLink: {
        label: "تغيير الرقم",
        to: "/auth/forgot-password",
      },
      title: "إعادة تعيين كلمة المرور",
      subtitle: "أدخل الرمز المكوّن من 6 أرقام الذي أرسلناه إليك واختر كلمة مرور جديدة.",
      submitLabel: "تحقق",
      fields: [
        {
          name: "otp",
          type: "otp",
          otpLength: 6,
        },
        {
          name: "new-password",
          label: "كلمة المرور الجديدة",
          type: "password",
          placeholder: "8 أحرف على الأقل",
        },
        {
          name: "confirm-password",
          label: "تأكيد كلمة المرور",
          type: "password",
          placeholder: "أعد إدخال كلمة المرور الجديدة",
        },
      ],
    },
  },
  "verify-login": {
    en: {
      backLink: {
        label: "Back to sign in",
        to: "/auth/signin",
      },
      title: "Two-step verification",
      subtitle:
        "Enter the 6-digit code we texted to your number to finish signing in.",
      submitLabel: "Verify & sign in",
      fields: [
        {
          name: "otp",
          type: "otp",
          otpLength: 6,
        },
      ],
    },
    ar: {
      backLink: {
        label: "العودة لتسجيل الدخول",
        to: "/auth/signin",
      },
      title: "التحقق بخطوتين",
      subtitle: "أدخل الرمز المكوّن من 6 أرقام الذي أُرسل إلى رقمك لإكمال تسجيل الدخول.",
      submitLabel: "تحقق وسجّل الدخول",
      fields: [
        {
          name: "otp",
          type: "otp",
          otpLength: 6,
        },
      ],
    },
  },
};

export const COUNTRY_CODES = [
  { code: "+20", flag: "🇪🇬", label: "Egypt (+20)" },
  { code: "+966", flag: "🇸🇦", label: "Saudi Arabia (+966)" },
  { code: "+971", flag: "🇦🇪", label: "UAE (+971)" },
];
