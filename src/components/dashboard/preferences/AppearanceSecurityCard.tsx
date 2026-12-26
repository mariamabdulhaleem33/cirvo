import PreferenceToggleRow from "@/components/dashboard/preferences/PreferenceToggleRow";
import PreferencesCard from "@/components/dashboard/preferences/PreferencesCard";
import {
  SECURITY_TOGGLE_FIELDS,
} from "@/constants/dashboard/preferencesData";
import type { AdminPreferencesState, ToggleFieldConfig } from "@/types/dashboard/preferences";
import { useSettings } from "@/context/SettingsContext";

interface AppearanceSecurityCardProps {
  prefs: AdminPreferencesState;
  onToggle: (key: ToggleFieldConfig["key"]) => void;
}

export default function AppearanceSecurityCard({
  prefs,
  onToggle,
}: AppearanceSecurityCardProps) {
  const { t, isDark, toggleTheme, language, toggleLanguage } = useSettings();

  const TOGGLE_LABELS: Record<string, [string, string]> = {
    darkMode: ["Dark mode", "الوضع الداكن"],
    arabicInterface: ["Arabic interface", "الواجهة العربية"],
    recordingConsentNotice: ["Recording consent notice", "إشعار الموافقة على التسجيل"],
    dailyEmailSummary: ["Daily email summary", "الملخص اليومي بالبريد"],
    twoStepVerification: ["Two-step verification", "التحقق بخطوتين"],
  };
  const TOGGLE_DESCS: Record<string, [string, string]> = {
    recordingConsentNotice: ["Shown to everyone when a recording starts", "يظهر للجميع عند بدء التسجيل"],
    dailyEmailSummary: ["8:00 AM to 3 recipients", "٨:٠٠ صباحًا لـ ٣ مستلمين"],
    twoStepVerification: ["A 6-digit SMS code after your password at sign in", "رمز SMS من 6 أرقام بعد كلمة المرور عند تسجيل الدخول"],
  };

  return (
    <PreferencesCard title={t("Appearance & security", "المظهر والأمان")}>
      {SECURITY_TOGGLE_FIELDS.map((f) => {
        const isDarkToggle = f.key === "darkMode";
        const isLangToggle = f.key === "arabicInterface";
        const checked = isDarkToggle
          ? isDark
          : isLangToggle
            ? language === "ar"
            : prefs[f.key];
        const handleChange = isDarkToggle
          ? toggleTheme
          : isLangToggle
            ? toggleLanguage
            : () => onToggle(f.key);
        return (
          <PreferenceToggleRow
            key={f.key}
            title={t(...(TOGGLE_LABELS[f.key] ?? [f.title, f.title]))}
            description={f.description ? t(...(TOGGLE_DESCS[f.key] ?? [f.description, f.description])) : ""}
            checked={checked}
            onChange={handleChange}
          />
        );
      })}
    </PreferencesCard>
  );
}