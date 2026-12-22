import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Bell, Calendar, LogOut, Menu, Moon, Search, Sun } from "lucide-react";
import { DASHBOARD_TOPBAR_BY_ROLE } from "@/constants/dashboard/navigation";
import { useLocalized, useSettings } from "@/context/SettingsContext";
import { getInitials, useCurrentUserQuery } from "@/hooks/queries/useCurrentUser";
import type { UserRole } from "@/types/auth";
import Btn from "../ui/Btn";

interface DashboardTopbarProps {
  role: UserRole;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  unreadNotificationsCount?: number;
  onOpenSidebar?: () => void;
}

function formatTodayDate(language: string, timeZone?: string): string {
  return new Intl.DateTimeFormat(language === "ar" ? "ar-EG" : "en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: timeZone || "Africa/Cairo",
  }).format(new Date());
}

export default function DashboardTopbar({
  role,
  searchValue = "",
  onSearchChange,
  unreadNotificationsCount = 0,
  onOpenSidebar,
}: DashboardTopbarProps) {

  const { isDark, toggleTheme, toggleLanguage, isRtl, language, t } =
    useSettings();
  const config = useLocalized(DASHBOARD_TOPBAR_BY_ROLE[role]);
  const { data: currentUser, isLoading } = useCurrentUserQuery();

  const todayLabel = useMemo(
    () => formatTodayDate(language, currentUser?.timezone),
    [language, currentUser?.timezone]
  );

  const displayName = currentUser?.name ?? t("User", "مستخدم");
  const displayInitials = currentUser?.initials ?? getInitials(displayName);
  const displayRole = currentUser?.role ?? role;
  const avatarColor = currentUser?.avatar?.color;

  return (
    <header className="min-h-16 border-b border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary px-3 sm:px-6 py-2 sm:py-0 flex items-center justify-between gap-3 sm:gap-4 sticky top-0 z-20">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label={t("Open menu", "فتح القائمة")}
          className="lg:hidden w-9 h-9 rounded-lg border border-[#e2e8f0] dark:border-white/15 flex items-center justify-center text-text-sub hover:text-text-ink cursor-pointer shrink-0"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="min-w-0">
          <h1 className="text-sm font-bold text-text-ink leading-tight truncate">
            {config.title}
          </h1>
          <div className="flex items-center gap-2 text-[11px] text-text-sub">
            <span className="truncate hidden xs:inline sm:inline">
              {currentUser?.organizationName}
            </span>
            <span aria-hidden="true" className="hidden sm:inline">
              •
            </span>
            <span className="inline-flex items-center gap-1 shrink-0 font-medium text-text-sub">
              <Calendar className="w-3 h-3 text-[#4f46e5] dark:text-[#8b9aff]" />
              {todayLabel}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {config.showSearch && (
          <div className="relative hidden md:block w-56 lg:w-72">
            <Search className="w-4 h-4 text-text-sub absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchValue}
              onChange={(e) => onSearchChange?.(e.target.value)}
              placeholder={t("Search members, sessions...", "ابحث في الأعضاء، الجلسات...")}
              className="w-full h-9 rounded-lg border border-[#e2e8f0] dark:border-white/15 bg-[#f8fafc] dark:bg-white/5 ps-9 pe-11 text-xs text-text-ink focus:outline-none focus:border-[#4f46e5] focus:bg-white dark:focus:bg-white/10"
            />
            <kbd className="text-[10px] text-text-sub border border-[#e2e8f0] dark:border-white/15 bg-white dark:bg-white/5 rounded px-1.5 py-0.5 absolute end-2 top-1/2 -translate-y-1/2">
              ⌘K
            </kbd>
          </div>
        )}

        {config.sessionChip && (
          <span
            className={`hidden xl:inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium ${
              config.sessionChip.variant === "warning"
                ? "bg-[#fff7ed] dark:bg-[#c26a1a]/20 text-[#c26a1a] dark:text-[#f5a45f]"
                : "bg-[#eef0ff] dark:bg-[#4f46e5]/20 text-[#4f46e5] dark:text-[#8b9aff]"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                config.sessionChip.variant === "warning"
                  ? "bg-[#f59e0b]"
                  : "bg-[#4f46e5]"
              }`}
            />
            {config.sessionChip.label}
          </span>
        )}

        <Link to={config.enterOfficeTo} className="shrink-0 hidden sm:block">
          <Btn
            type="main"
            label={t("Enter office", "ادخل المكتب")}
            ico={<LogOut className="w-4 h-4" />}
          />
        </Link>

        <button
          type="button"
          onClick={toggleLanguage}
          aria-label={t("Switch language", "تبديل اللغة")}
          className="w-9 h-9 rounded-lg border border-[#e2e8f0] dark:border-white/15 flex items-center justify-center text-xs font-semibold text-text-sub hover:text-text-ink cursor-pointer shrink-0"
        >
          {isRtl ? "EN" : "ع"}
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={t("Toggle theme", "تبديل المظهر")}
          className="w-9 h-9 rounded-lg border border-[#e2e8f0] dark:border-white/15 flex items-center justify-center text-text-sub hover:text-text-ink cursor-pointer shrink-0"
        >
          {isDark ? (
            <Sun className="w-4 h-4" />
          ) : (
            <Moon className="w-4 h-4" />
          )}
        </button>

        <button
          type="button"
          aria-label={t("Notifications", "الإشعارات")}
          className="relative w-9 h-9 rounded-lg border border-[#e2e8f0] dark:border-white/15 flex items-center justify-center text-text-sub hover:text-text-ink cursor-pointer shrink-0"
        >
          <Bell className="w-4 h-4" />
          {unreadNotificationsCount > 0 && (
            <span className="w-1.5 h-1.5 rounded-full bg-[#ef4444] absolute top-2 end-2" />
          )}
        </button>

        <div className="flex items-center gap-2 ps-2 border-s border-[#e8ecf5] dark:border-white/10">
          <span
            className={`w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
              avatarColor
                ? "text-white"
                : "bg-[#eef0ff] dark:bg-[#4f46e5]/20 text-[#4f46e5] dark:text-[#8b9aff]"
            }`}
            style={avatarColor ? { backgroundColor: avatarColor } : undefined}
          >
            {displayInitials}
          </span>
          <div className="hidden sm:block leading-tight">
            <p className="text-xs font-semibold text-text-ink">
              {isLoading ? t("Loading...", "جارٍ التحميل...") : displayName}
            </p>
            <p className="text-[10px] text-text-sub capitalize">
              {displayRole}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
