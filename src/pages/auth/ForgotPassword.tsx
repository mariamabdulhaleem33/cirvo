import { AuthForm } from "@/components/auth/AuthForm";

export default function ForgotPassword() {
  return (
    <div className="flex w-4/7">
      <AuthForm formKey="forgot-password"  />
    </div>
  );
}