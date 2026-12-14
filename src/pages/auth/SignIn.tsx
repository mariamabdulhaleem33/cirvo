import { AuthForm } from "@/components/auth/AuthForm";

export default function SignIn() {
  return (
    <div className="flex w-4/7">
      <AuthForm formKey="signin"  />
    </div>
  );
}