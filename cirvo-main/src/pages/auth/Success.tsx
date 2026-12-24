import { useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Verified } from "lucide-react";
import { toast } from "sonner";
import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/SettingsContext";

interface SuccessLocationState {
  toastMessage?: string;
}

export default function Success() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as SuccessLocationState | null) ?? {};
  const shownToastRef = useRef(false);
  const { t } = useSettings();

  useEffect(() => {
    if (!state.toastMessage || shownToastRef.current) return;

    shownToastRef.current = true;
    toast.success(state.toastMessage, { id: "password-reset-success" });

    navigate(location.pathname, {
      replace: true,
      state: {},
    });
  }, [state.toastMessage, location.pathname, navigate]);

  return (
    <div className="flex w-full">
      <div className="w-full flex flex-col justify-center items-center bg-bg-primary px-6 sm:px-12 lg:px-15 py-12 lg:py-20 space-y-6">
        <Verified color="green" />
        <h1 className="text-[1.75rem] font-bold text-text-ink text-center">
          {t("Password reset", "تمت إعادة تعيين كلمة المرور")}
        </h1>
        <p className="text-sm text-text-sub max-w-sm text-center">
          {t(
            "You can now sign in with your new password.",
            "يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة."
          )}
        </p>
        <Link to="/auth/signin" className="w-full">
          <Btn type="main" label={t("Back to sign in", "العودة لتسجيل الدخول")} />
        </Link>
      </div>
    </div>
  );
}