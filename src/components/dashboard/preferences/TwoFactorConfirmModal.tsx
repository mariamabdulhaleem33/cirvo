import { useState } from "react";
import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/SettingsContext";

interface TwoFactorConfirmModalProps {
  open: boolean;
  /** true when turning 2FA on, false when turning it off. */
  enabling: boolean;
  pending?: boolean;
  errorMessage?: string | null;
  onCancel: () => void;
  onConfirm: (password: string) => void;
}

export default function TwoFactorConfirmModal({
  open,
  enabling,
  pending = false,
  errorMessage,
  onCancel,
  onConfirm,
}: TwoFactorConfirmModalProps) {
  const { t } = useSettings();
  const [password, setPassword] = useState("");
  // Reset the field every time the modal is (re)opened — render-adjust pattern.
  const [wasOpen, setWasOpen] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setPassword("");
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4">
      <div className="w-full max-w-md rounded-3xl border border-[#e2e8f0] dark:border-white/15 bg-white dark:bg-bg-secondary p-6 shadow-xl space-y-4">
        <h3 className="text-lg font-bold text-text-ink">
          {enabling
            ? t("Turn on two-step verification?", "تفعيل التحقق بخطوتين؟")
            : t("Turn off two-step verification?", "إيقاف التحقق بخطوتين؟")}
        </h3>
        <p className="text-sm text-text-sub">
          {enabling
            ? t(
                "Next time you sign in, we'll text a 6-digit code to your phone after your password.",
                "عند تسجيل الدخول القادم، سيُرسل رمز مكوّن من 6 أرقام إلى هاتفك بعد كلمة المرور.",
              )
            : t(
                "You'll sign in with your password only.",
                "ستسجلين الدخول بكلمة المرور فقط.",
              )}
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onConfirm(password);
          }}
          className="space-y-3"
        >
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t("Current password", "كلمة المرور الحالية")}
            autoFocus
            className="w-full h-11 rounded-xl border border-[#d6dae4] dark:border-white/15 bg-white dark:bg-white/5 px-3.5 text-sm text-text-ink placeholder:text-text-hint focus:outline-none focus:ring-2 focus:ring-[#4f46e5]/40"
          />

          {errorMessage && (
            <p role="alert" className="text-xs text-red-600 dark:text-red-400">
              {errorMessage}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <div className="w-1/3">
              <Btn
                type="secondary"
                LinkLabel={t("Cancel", "إلغاء")}
                onClick={onCancel}
              />
            </div>
            <Btn
              type="main"
              label={enabling ? t("Turn on", "تفعيل") : t("Turn off", "إيقاف")}
              buttonType="submit"
              isLoading={pending}
              disabled={!password}
              width="w-auto px-5"
            />
          </div>
        </form>
      </div>
    </div>
  );
}
