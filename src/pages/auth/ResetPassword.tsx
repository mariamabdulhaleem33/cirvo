import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { AuthForm } from "@/components/auth/AuthForm";
import { useResetPasswordMutation } from "@/hooks/queries/useAuth";
import { localizeAuthMessage } from "@/lib/authMessages";
import { normalizePhone } from "@/lib/utils";
import { authFormResetPasswordSchema } from "@/validation/authSchemas";

interface ResetLocationState {
  phone?: string;
  toastMessage?: string;
}

export default function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as ResetLocationState | null) ?? {};

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const resetMutation = useResetPasswordMutation();
  const shownToastRef = useRef(false);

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
      const apiErr = err as {
        response?: {
          data?: {
            message?: string;
            errors?: Record<string, string[]>;
          };
        };
        message?: string;
      };

      const rawError =
        apiErr?.response?.data?.errors?.code?.[0] ??
        apiErr?.response?.data?.errors?.password?.[0] ??
        apiErr?.response?.data?.errors?.phone?.[0] ??
        apiErr?.response?.data?.message ??
        apiErr?.message;

      const message = localizeAuthMessage(
        rawError,
        "Failed to reset password."
      );
      setErrorMessage(message);
      toast.error(message, { id: "reset-password-error" });
    }
  };

  return (
    <div className="flex w-full">
      <AuthForm
        formKey="reset-password"
        schema={authFormResetPasswordSchema}
        onSubmit={handleSubmit}
        isLoading={resetMutation.isPending}
        errorMessage={errorMessage}
      />
    </div>
  );
}