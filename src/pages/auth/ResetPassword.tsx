import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { AuthForm } from "@/components/auth/AuthForm";
import { useForgotPasswordMutation, useResetPasswordMutation } from "@/hooks/queries/useAuth";
import { useSettings } from "@/context/useSettings";
import { localizeAuthMessage } from "@/lib/authMessages";
import { normalizePhone } from "@/lib/utils";
import type { ApiErrorShape } from "@/services/apiClient";
import { authFormResetPasswordSchema } from "@/validation/authSchemas";

interface ResetLocationState {
  phone?: string;
  toastMessage?: string;
}

export default function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as ResetLocationState | null) ?? {};

  const { t } = useSettings();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const resetMutation = useResetPasswordMutation();
  const resendMutation = useForgotPasswordMutation();
  const [resendCooldown, setResendCooldown] = useState(0);
  const shownToastRef = useRef(false);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const id = window.setInterval(
      () => setResendCooldown((c) => (c > 1 ? c - 1 : 0)),
      1000,
    );
    return () => window.clearInterval(id);
  }, [resendCooldown]);

  const handleResend = async () => {
    if (!phone || resendCooldown > 0 || resendMutation.isPending) return;
    try {
      await resendMutation.mutateAsync({ phone });
      setResendCooldown(60);
      toast.success(t("A new code was sent to your number.", "تم إرسال كود جديد لرقمك."));
    } catch (err) {
      const apiErr = (err ?? {}) as Partial<ApiErrorShape> & {
        response?: { data?: { message?: string } };
      };
      toast.error(
        apiErr.status === 419
          ? t(
              "Your security session expired. Please try again.",
              "انتهت صلاحية جلسة الأمان. حاولي مرة أخرى."
            )
          : localizeAuthMessage(
              apiErr.response?.data?.message ?? apiErr.message,
              t("Failed to resend the code.", "فشل إعادة إرسال الكود.")
            )
      );
    }
  };

  const phone =
    state.phone ??
    normalizePhone((location.state as Record<string, string>) ?? {});

  useEffect(() => {
    if (!phone) {
      navigate("/auth/forgot-password", { replace: true });
    }
  }, [phone, navigate]);

  useEffect(() => {
    if (!state.toastMessage || shownToastRef.current) return;

    shownToastRef.current = true;
    toast.success(state.toastMessage, { id: "forgot-password-sent" });

    navigate(location.pathname, {
      replace: true,
      state: { phone: state.phone },
    });
  }, [state.toastMessage, state.phone, location.pathname, navigate]);

  const handleSubmit = async (values: Record<string, string>) => {
    if (!phone) return;
    setErrorMessage(null);

    const password = values["new-password"] ?? "";
    const passwordConfirmation = values["confirm-password"] ?? "";

    try {
      const res = await resetMutation.mutateAsync({
        phone,
        code: (values["otp"] ?? "").trim(),
        password,
        password_confirmation: passwordConfirmation,
      });

      const successMessage = localizeAuthMessage(
        res?.message,
        "Password reset successfully."
      );

      navigate("/auth/success", {
        replace: true,
        state: { toastMessage: successMessage },
      });
    } catch (err) {
      const apiErr = (err ?? {}) as Partial<ApiErrorShape> & {
        response?: {
          data?: {
            message?: string;
            errors?: Record<string, string[]>;
          };
        };
      };
      const fieldErrors = apiErr.errors ?? apiErr.response?.data?.errors;

      const rawError =
        fieldErrors?.code?.[0] ??
        fieldErrors?.password?.[0] ??
        fieldErrors?.phone?.[0] ??
        (fieldErrors ? Object.values(fieldErrors).flat()[0] : undefined) ??
        apiErr.response?.data?.message ??
        apiErr.message;

      const message =
        apiErr.status === 419
          ? t(
              "Your security session expired. Please try again.",
              "انتهت صلاحية جلسة الأمان. حاولي مرة أخرى."
            )
          : localizeAuthMessage(rawError, "Failed to reset password.");
      setErrorMessage(message);
      toast.error(message, { id: "reset-password-error" });
    }
  };

  return (
    <div className="flex flex-col gap-2 w-full">
      <AuthForm
        formKey="reset-password"
        schema={authFormResetPasswordSchema}
        onSubmit={handleSubmit}
        isLoading={resetMutation.isPending}
        errorMessage={errorMessage}
      />

      <p className="mt-4 text-center text-xs text-text-sub">
        {t("Didn't get the code?", "لم يصل بعد؟")}{" "}
        <button
          type="button"
          onClick={handleResend}
          disabled={resendCooldown > 0 || resendMutation.isPending}
          className="font-semibold text-[#4f46e5] dark:text-[#8b9aff] hover:underline disabled:opacity-50 disabled:no-underline cursor-pointer disabled:cursor-default"
        >
          {resendCooldown > 0
            ? t(`Resend in ${resendCooldown}s`, `أعد الإرسال بعد ${resendCooldown} ثانية`)
            : t("Resend code", "أعد إرسال الكود")}
        </button>
      </p>
    </div>
  );
}
