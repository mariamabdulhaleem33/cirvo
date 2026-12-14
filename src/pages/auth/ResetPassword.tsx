import { AuthForm } from "@/components/auth/AuthForm";

export default function ResetPassword() {
  return (
    <div className="flex w-4/7">
      <AuthForm formKey="reset-password" />
    </div>
  );
}