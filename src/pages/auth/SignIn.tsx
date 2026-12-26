import { useCallback, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { FieldValues } from "react-hook-form";
import { toast } from "sonner";
import type { ZodType } from "zod";
import { AuthForm } from "@/components/auth/AuthForm";
import { authFormSignInSchema } from "@/validation/authSchemas";
import { localizeAuthMessage } from "@/lib/authMessages";
import { useSettings } from "@/context/SettingsContext";
import {
  clearSavedOrgId,
  extractAuthUser,
  getRoleHomeRoute,
  resolveActiveMembership,
  setSavedOrgId,
} from "@/lib/auth";
import {
  clearPendingApprovalMessage,
  getPendingApprovalMessage,
  isApprovalPendingMessage,
  savePendingApprovalMessage,
} from "@/lib/pendingApproval";
import {
  useLoginMutation,
  useResendLoginCodeMutation,
  useVerifyLoginOtpMutation,
} from "@/hooks/queries/useAuth";
import type { LoginResponse } from "@/types/auth";

interface SignInLocationState {
  from?: { pathname?: string };
  phone?: string;
  pendingApprovalMessage?: string;
}

export default function SignIn() {
  const { t } = useSettings();
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as SignInLocationState | null) ?? null;

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  // Shown when the typed phone has a stored pending-approval message.
  const [typedWarning, setTypedWarning] = useState<string | null>(null);
  // Saved message for the phone carried in navigation state (checked once on mount).
  const [savedWarning] = useState<string | null>(() => {
    if (!state?.phone || state?.pendingApprovalMessage) return null;
    const saved = getPendingApprovalMessage(state.phone);
    return saved ? localizeAuthMessage(saved) : null;
  });
  const warningMessage =
    typedWarning ??
    (state?.pendingApprovalMessage
      ? localizeAuthMessage(state.pendingApprovalMessage)
      : null) ??
    savedWarning;
  const [pending2FA, setPending2FA] = useState<{ phone: string } | null>(null);

  const lastCheckedPhoneRef = useRef<string>("");

  const loginMutation = useLoginMutation();
  const verifyOtpMutation = useVerifyLoginOtpMutation();
  const resendCodeMutation = useResendLoginCodeMutation();

  const from = state?.from?.pathname;

  const initialSignInValues = state?.phone
    ? { "phone-number": state.phone.replace(/^\+\d{1,3}/, "") }
    : undefined;

  const handleValuesChange = useCallback(
    (values: Record<string, string>) => {
      const phone = (
        values["phone-number-full"] ??
        values["phone-number"] ??
        ""
      ).trim();

      if (phone === lastCheckedPhoneRef.current) return;
      lastCheckedPhoneRef.current = phone;

      if (!phone) return;
      const saved = getPendingApprovalMessage(phone);
      if (saved) {
        setTypedWarning(localizeAuthMessage(saved));
      }
    },
    []
  );

  const finishSignIn = (payload: LoginResponse, phone: string) => {
    const user = extractAuthUser(payload);
    const active = resolveActiveMembership(user?.memberships ?? []);
    // Platform admins have no org membership — they go to the platform area.
    const role =
      active?.role ?? (user?.is_platform_admin ? ("platform" as const) : undefined);

    if (!user || !role) {
      const msg = "No active organization membership found.";
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    clearPendingApprovalMessage(phone);
    if (role === "platform") {
      clearSavedOrgId();
    } else if (active?.organization?.id) {
      setSavedOrgId(active.organization.id);
    }

    toast.success(
      user.name ? `Signed in as ${user.name}` : "Signed in successfully."
    );

    const target =
      from && from.startsWith(`/${role}`) ? from : getRoleHomeRoute(role);

    navigate(target, {
      replace: true,
      state: { loginToast: true },
    });
  };

  const handleSignIn = async (values: Record<string, string>) => {
    setErrorMessage(null);

    const phone = (
      values["phone-number-full"] ??
      values["phone-number"] ??
      ""
    ).trim();
    const password = values.password ?? "";
    const savedApproval = getPendingApprovalMessage(phone);

    if (savedApproval) {
      setTypedWarning(localizeAuthMessage(savedApproval));
    }

    try {
      const { status, data } = await loginMutation.mutateAsync({
        phone,
        password,
      });

      // Two-step verification: the API answers 202 with
      // { code: "two_factor_required" } and texts a 6-digit code.
      if (status === 202 || data.code === "two_factor_required") {
        setPending2FA({ phone });
        toast.info(
          t(
            "Enter the code we sent to your phone.",
            "أدخل الرمز المرسل إلى هاتفك."
          )
        );
        return;
      }

      finishSignIn(data, phone);
    } catch (err) {
      const apiErr = err as {
        status?: number;
        message?: string;
        errors?: Record<string, string[]>;
      };

      const rawMsg =
        apiErr.errors?.phone?.[0] ||
        apiErr.errors?.password?.[0] ||
        apiErr.message;
      const msg = localizeAuthMessage(rawMsg, "Invalid phone number or password.");

      if (apiErr.status === 403 || isApprovalPendingMessage(rawMsg)) {
        const approvalText = localizeAuthMessage(
          savedApproval || rawMsg,
          "Request sent. You can sign in once your organization is approved."
        );
        savePendingApprovalMessage(phone, approvalText);
        setTypedWarning(approvalText);
        toast.warning(approvalText);
        return;
      }

      setErrorMessage(msg);
      toast.error(msg);
    }
  };

  const handleVerifyOtp = async (values: Record<string, string>) => {
    if (!pending2FA) return;
    setErrorMessage(null);

    try {
      const me = await verifyOtpMutation.mutateAsync({
        code: values.otp ?? "",
      });

      finishSignIn(me, pending2FA.phone);
    } catch (err) {
      const apiErr = err as {
        message?: string;
        errors?: Record<string, string[]>;
      };
      const rawMsg = apiErr.errors?.code?.[0] ?? apiErr.message;
      const msg = /code is invalid or has expired/i.test(rawMsg ?? "")
        ? t(
            "The code is invalid or has expired.",
            "الرمز غير صحيح أو منتهي الصلاحية."
          )
        : localizeAuthMessage(
            rawMsg,
            t("Invalid verification code.", "رمز التحقق غير صحيح.")
          );
      setErrorMessage(msg);
      toast.error(msg);
    }
  };

  const handleResendCode = async () => {
    if (!pending2FA) return;
    setErrorMessage(null);

    try {
      await resendCodeMutation.mutateAsync();
      toast.success(
        t("A new code has been sent.", "تم إرسال رمز جديد إلى هاتفك.")
      );
    } catch (err) {
      const apiErr = err as { message?: string };
      const msg = localizeAuthMessage(
        apiErr.message,
        t("Couldn't resend the code. Try again shortly.", "تعذّرت إعادة إرسال الرمز. حاولي بعد قليل.")
      );
      toast.error(msg);
    }
  };

  return (
    <div className="flex w-full min-w-0 justify-center lg:justify-start">
      {pending2FA ? (
        <AuthForm
          formKey="verify-login"
          onSubmit={handleVerifyOtp}
          onBack={() => setPending2FA(null)}
          isLoading={verifyOtpMutation.isPending}
          errorMessage={errorMessage}
          warningMessage={warningMessage}
          onResendCode={handleResendCode}
          resendPending={resendCodeMutation.isPending}
        />
      ) : (
        <AuthForm
          formKey="signin"
          schema={authFormSignInSchema as unknown as ZodType<FieldValues>}
          onSubmit={handleSignIn}
          onValuesChange={handleValuesChange}
          isLoading={loginMutation.isPending}
          errorMessage={errorMessage}
          warningMessage={warningMessage}
          initialValues={initialSignInValues}
        />
      )}
    </div>
  );
}