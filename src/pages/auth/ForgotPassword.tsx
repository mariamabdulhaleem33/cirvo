import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthForm } from "@/components/auth/AuthForm";
import { useForgotPasswordMutation } from "@/hooks/queries/useAuth";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const forgotMutation = useForgotPasswordMutation();

  const handleSubmit = async (values: Record<string, string>) => {
    setErrorMessage(null);
    const phone = values["phone-number-full"] ?? values["phone-number"] ?? "";

    try {
      await forgotMutation.mutateAsync({ phone });
      navigate("/auth/reset-password", { state: { phone } });
    } catch (err) {
      const apiErr = err as { message?: string };
      setErrorMessage(apiErr.message ?? "Failed to send verification code.");
    }
  };

  return (
    <div className="flex w-full">
      <AuthForm
        formKey="forgot-password"
        onSubmit={handleSubmit}
        isLoading={forgotMutation.isPending}
        errorMessage={errorMessage}
      />
    </div>
  );
}
