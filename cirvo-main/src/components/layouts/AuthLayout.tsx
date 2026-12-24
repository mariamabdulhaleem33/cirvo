import { Outlet } from "react-router-dom";
import { Moon, Sun } from "lucide-react";
import ArtPanel from "../auth/ArtPanel";
import { useSettings } from "@/context/SettingsContext";

export default function AuthLayout() {
  const { t } = useSettings();

  const { isDark, toggleTheme, toggleLanguage, isRtl } = useSettings();

  return (
    <div className="flex flex-col lg:flex-row min-h-screen w-full overflow-x-hidden bg-bg-primary">
      <div className="hidden lg:flex lg:w-1/3 shrink-0">
        <ArtPanel />
      </div>

      {/* Floating theme / language toggles */}
      <div className="fixed top-3 end-3 sm:top-4 sm:end-4 z-50 flex items-center gap-2">
        <button
          type="button"
          onClick={toggleLanguage}
          aria-label={t("Switch language", "تبديل اللغة")}
          className="w-9 h-9 rounded-lg bg-bg-secondary border border-[#d6d9e0] dark:border-white/15 flex items-center justify-center text-xs font-semibold text-text-ink hover:border-[#6b68ed]/50 transition-colors cursor-pointer shadow-sm"
        >
          {isRtl ? "EN" : "ع"}
        </button>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={t("Toggle theme", "تبديل المظهر")}
          className="w-9 h-9 rounded-lg bg-bg-secondary border border-[#d6d9e0] dark:border-white/15 flex items-center justify-center text-text-ink hover:border-[#6b68ed]/50 transition-colors cursor-pointer shadow-sm"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>

      <main className="flex flex-1 min-w-0 justify-center lg:justify-start">
        <Outlet />
      </main>
    </div>
  );
}
