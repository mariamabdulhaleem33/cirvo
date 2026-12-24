const ARABIC_TO_ENGLISH_MESSAGES: Array<[RegExp, string]> = [
  [
    /قيمة\s*student\s*count\s*غير\s*صحيحة/i,
    "Invalid student count value.",
  ],
  [/عدد\s*الطلاب\s*غير\s*صحيح/i, "Invalid student count value."],
  [
    /بيانات\s*(الدخول|تسجيل\s*الدخول)\s*غير\s*صحيحة/i,
    "Invalid phone number or password.",
  ],
  [
    /رقم\s*الهاتف\s*مستخدم\s*بالفعل/i,
    "This phone number is already registered.",
  ],
  [
    /بانتظار\s*الموافقة/i,
    "Request sent. You can sign in once your organization is approved.",
  ],
  [/قيد\s*المراجعة/i, "Your organization request is still under review."],

  // Forgot / Reset Password messages
  [
    /(إذا|لو)\s*كان\s*(هذا\s*)?الرقم\s*(مرتبط|مسجل|ينتمي)/i,
    "If the number belongs to an account, a code has been sent.",
  ],
  [
    /تم\s*إرسال\s*(رمز|كود)\s*(التحقق)?/i,
    "If the number belongs to an account, a code has been sent.",
  ],
  [
    /(رمز|كود)\s*(التحقق)?\s*غير\s*صحيح/i,
    "Invalid verification code.",
  ],
  [
    /(رمز|كود)\s*(التحقق)?\s*منتهي\s*(الصلاحية)?/i,
    "Verification code has expired.",
  ],
  [
    /انتهت\s*صلاحية\s*(الرمز|الكود)/i,
    "Verification code has expired.",
  ],
  [
    /كلمة\s*(المرور|السر)\s*غير\s*متطابق[ةه]/i,
    "Passwords do not match.",
  ],
  [
    /تأكيد\s*كلمة\s*(المرور|السر)\s*غير\s*متطابق/i,
    "Passwords do not match.",
  ],
  [
    /كلمة\s*(المرور|السر)\s*يجب\s*أن\s*لا\s*تقل/i,
    "Password must be at least 8 characters.",
  ],
  [
    /(الحساب|المستخدم)\s*غير\s*موجود/i,
    "Account not found.",
  ],
  [
    /تم\s*(تغيير|إعادة\s*تعيين|تحديث)\s*كلمة\s*(المرور|السر)\s*بنجاح/i,
    "Password reset successfully.",
  ],
  [
    /محاولات\s*كثيرة|يرجى\s*الانتظار/i,
    "Too many attempts. Please try again later.",
  ],
];

const HAS_ARABIC_REGEX = /[\u0600-\u06FF]/;

export function localizeAuthMessage(
  message?: string | null,
  fallback = "Something went wrong. Please try again."
): string {
  const trimmed = message?.trim();
  if (!trimmed) return fallback;

  for (const [pattern, english] of ARABIC_TO_ENGLISH_MESSAGES) {
    if (pattern.test(trimmed)) {
      return english;
    }
  }

  if (HAS_ARABIC_REGEX.test(trimmed)) {
    return fallback;
  }

  return trimmed;
}