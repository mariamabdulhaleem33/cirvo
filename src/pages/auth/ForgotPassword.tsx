import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { AuthForm } from "@/components/auth/AuthForm";
import { useSettings } from "@/context/useSettings";
import { useForgotPasswordMutation } from "@/hooks/queries/useAuth";
import { normalizePhone } from "@/lib/utils";
import type { ApiErrorShape } from "@/services/apiClient";
import { authFormForgotPasswordSchema } from "@/validation/authSchemas";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const { t } = useSettings();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const forgotMutation = useForgotPasswordMutation();

  const handleSubmit = async (values: Record<string, string>) => {
    setErrorMessage(null);
    const phone = normalizePhone(values);

    try {
      const res = await forgotMutation.mutateAsync({ phone });
      const englishFallback =
        "If the number belongs to an account, a code has been sent.";
      const rawMessage = res?.message?.trim();
      const isArabic = rawMessage ? /[\u0600-\u06FF]/.test(rawMessage) : false;
      const message = !rawMessage || isArabic ? englishFallback : rawMessage;

      navigate("/auth/reset-password", {
        state: { phone, toastMessage: message },
      });
    } catch (err) {
      const apiErr = (err ?? {}) as Partial<ApiErrorShape> & {
        response?: {
          data?: { message?: string; errors?: Record<string, string[]> };
        };
      };
      const fieldErrors = apiErr.errors ?? apiErr.response?.data?.errors;
      const firstFieldError = fieldErrors
        ? (fieldErrors.phone?.[0] ?? Object.values(fieldErrors).flat()[0])
        : undefined;

      const message =
        apiErr.status === 419
          ? t(
              "Your security session expired. Please try again.",
              "انتهت صلاحية جلسة الأمان. حاولي مرة أخرى."
            )
          : firstFieldError ??
            apiErr.response?.data?.message ??
            apiErr.message ??
            "Failed to send verification code.";

      setErrorMessage(message);
      toast.error(message);
    }
  };

  return (
    <div className="flex w-full">
      <AuthForm
        formKey="forgot-password"
        schema={authFormForgotPasswordSchema}
        onSubmit={handleSubmit}
        isLoading={forgotMutation.isPending}
        errorMessage={errorMessage}
      />
    </div>
  );
}
