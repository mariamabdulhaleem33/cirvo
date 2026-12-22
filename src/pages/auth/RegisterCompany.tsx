import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { FieldValues } from "react-hook-form";
import { toast } from "react-toastify";
import type { ZodType } from "zod";
import { AuthForm } from "@/components/auth/AuthForm";
import { authFormRegisterSchema } from "@/validation/authSchemas";
import { localizeAuthMessage } from "@/lib/authMessages";
import { useRegisterCompanyMutation } from "@/hooks/queries/useAuth";
import { savePendingApprovalMessage } from "@/lib/pendingApproval";

export default function RegisterCompany() {
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const registerMutation = useRegisterCompanyMutation();

  const handleSubmit = async (values: Record<string, string>) => {
    setErrorMessage(null);

    const phone = (
      values["phone-number-full"] ??
      values["phone-number"] ??
      ""
    ).trim();
    const companyName = (values["company-name"] ?? "").trim();
    const studentCount = (
      values["student_count"] ??
      values["number-of-students"] ??
      values["students_count"] ??
      ""
    ).trim();

    if (!studentCount) {
      const msg = "Invalid student count value.";
      setErrorMessage(msg);
      toast.warning(msg);
      return;
    }

    try {
      const res = await registerMutation.mutateAsync({
        company_name: companyName,
        name: (values["full-name"] ?? "").trim(),
        phone,
        password: values.password ?? "",
        password_confirmation: values["confirm-password"] ?? "",
        student_count: studentCount,
        terms: "true",
      });

      const approvalMessage = localizeAuthMessage(
        res.message,
        `Request sent. You can sign in once ${companyName} is approved.`
      );

      savePendingApprovalMessage(phone, approvalMessage);
      toast.warning(approvalMessage);

      navigate("/auth/signin", {
        replace: true,
        state: {
          phone,
          pendingApprovalMessage: approvalMessage,
        },
      });
    } catch (err) {
      const apiErr = err as {
        message?: string;
        errors?: Record<string, string[]>;
      };

      const rawFieldError =
        apiErr.errors?.student_count?.[0] ??
        (apiErr.errors ? Object.values(apiErr.errors).flat()[0] : undefined);
      const msg = localizeAuthMessage(
        rawFieldError || apiErr.message,
        "Could not submit registration."
      );

      setErrorMessage(msg);
      toast.error(msg);
    }
  };

  return (
    <div className="flex w-full min-w-0 justify-center lg:justify-start">
      <AuthForm
        formKey="register-company"
        schema={authFormRegisterSchema as unknown as ZodType<FieldValues>}
        onSubmit={handleSubmit}
        isLoading={registerMutation.isPending}
        errorMessage={errorMessage}
      />
    </div>
  );
}