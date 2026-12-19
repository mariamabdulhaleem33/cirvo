import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AuthForm } from "@/components/auth/AuthForm";
import { getRoleHomeRoute, setAuthSession } from "@/lib/auth";
import type { UserRole } from "@/types/auth";

export default function SignIn() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const from = (location.state as { from?: { pathname?: string } })?.from
    ?.pathname;

  const handleSignIn = async (values: Record<string, string>) => {
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const role: UserRole = "admin";
      const token = `dev-session-${Date.now()}`;

      void values;
      setAuthSession(token, role);

      const target = from && from.startsWith(`/${role}`) ? from : getRoleHomeRoute(role);
      navigate(target, { replace: true });
    } catch {
      setErrorMessage("Invalid phone number or password.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex w-4/7">
      <AuthForm
        formKey="signin"
        onSubmit={handleSignIn}
        isLoading={isLoading}
        errorMessage={errorMessage}
      />
    </div>
  );
}