import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AuthForm } from "@/components/auth/AuthForm";
import { useResetPasswordMutation } from "@/hooks/queries/useAuth";

export default function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const resetMutation = useResetPasswordMutation();

  const phone = (location.state as { phone?: string } | null)?.phone ?? "";

  const handleSubmit = async (values: Record<string, string>) => {
    setErrorMessage(null);

    if (!phone) {
      navigate("/auth/forgot-password", { replace: true });
      return;
    }

    const password = values["new-password"] ?? "";

    try {
      await resetMutation.mutateAsync({
        phone,
        code: values.otp ?? "",
        password,
        password_confirmation: password,
      });
      navigate("/auth/signin", { replace: true });
    } catch (err) {
      const apiErr = err as { message?: string };
      setErrorMessage(apiErr.message ?? "Failed to reset password.");
    }
  };

  return (
    <div className="flex w-full">
      <AuthForm
        formKey="reset-password"
        onSubmit={handleSubmit}
        isLoading={resetMutation.isPending}
        errorMessage={errorMessage}
      />
    </div>
  );
}
