import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Bell, Calendar, LogOut, Moon, Search } from "lucide-react";
import { DASHBOARD_TOPBAR_BY_ROLE } from "@/constants/dashboard/navigation";
import { getInitials, useCurrentUserQuery } from "@/hooks/queries/useCurrentUser";
import type { UserRole } from "@/types/auth";
import Btn from "../ui/Btn";

interface DashboardTopbarProps {
  role: UserRole;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  unreadNotificationsCount?: number;
  onToggleTheme?: () => void;
}

function formatTodayDate(timeZone?: string): string {
  return new Intl.DateTimeFormat("en-GB", {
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
  onToggleTheme,
}: DashboardTopbarProps) {
  const config = DASHBOARD_TOPBAR_BY_ROLE[role];
  const { data: currentUser, isLoading } = useCurrentUserQuery();

  const todayLabel = useMemo(
    () => formatTodayDate(currentUser?.timezone),
    [currentUser?.timezone]
  );

  const displayName = currentUser?.name ?? "User";
  const displayInitials = currentUser?.initials ?? getInitials(displayName);
  const displayRole = currentUser?.role ?? role;
  const avatarColor = currentUser?.avatar?.color;

  return (
    <header className="h-16 border-b border-[#e8ecf5] bg-white px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
      <div className="min-w-0">
        <h1 className="text-sm font-bold text-text-ink leading-tight">
          {config.title}
        </h1>
        <div className="flex items-center gap-2 text-[11px] text-text-sub">
          <span className="truncate">
              {currentUser?.organizationName}
          </span>
          <span aria-hidden="true">•</span>
          <span className="inline-flex items-center gap-1 shrink-0 font-medium text-text-sub">
            <Calendar className="w-3 h-3 text-[#4f46e5]" />
            {todayLabel}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {config.showSearch && (
          <div className="relative hidden md:block w-72">
            <Search className="w-4 h-4 text-text-sub absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchValue}
              onChange={(e) => onSearchChange?.(e.target.value)}
              placeholder="Search members, sessions..."
              className="w-full h-9 rounded-lg border border-[#e2e8f0] bg-[#f8fafc] pl-9 pr-11 text-xs text-text-ink focus:outline-none focus:border-[#4f46e5] focus:bg-white"
            />
            <kbd className="text-[10px] text-text-sub border border-[#e2e8f0] bg-white rounded px-1.5 py-0.5 absolute right-2 top-1/2 -translate-y-1/2">
              ⌘K
            </kbd>
          </div>
        )}

        {config.sessionChip && (
          <span
            className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium ${
              config.sessionChip.variant === "warning"
                ? "bg-[#fff7ed] text-[#c26a1a]"
                : "bg-[#eef0ff] text-[#4f46e5]"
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

        <Link to={config.enterOfficeTo} className="shrink-0">
          <Btn
            type="main"
            label="Enter office"
            ico={<LogOut className="w-4 h-4" />}
          />
        </Link>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label="Toggle theme"
          className="w-9 h-9 rounded-lg border border-[#e2e8f0] flex items-center justify-center text-text-sub hover:text-text-ink cursor-pointer shrink-0"
        >
          <Moon className="w-4 h-4" />
        </button>

        <button
          type="button"
          aria-label="Notifications"
          className="relative w-9 h-9 rounded-lg border border-[#e2e8f0] flex items-center justify-center text-text-sub hover:text-text-ink cursor-pointer shrink-0"
        >
          <Bell className="w-4 h-4" />
          {unreadNotificationsCount > 0 && (
            <span className="w-1.5 h-1.5 rounded-full bg-[#ef4444] absolute top-2 right-2" />
          )}
        </button>

        <div className="flex items-center gap-2 pl-2 border-l border-[#e8ecf5]">
          <span
            className={`w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
              avatarColor
                ? "text-white"
                : "bg-[#eef0ff] text-[#4f46e5]"
            }`}
            style={avatarColor ? { backgroundColor: avatarColor } : undefined}
          >
            {displayInitials}
          </span>
          <div className="hidden sm:block leading-tight">
            <p className="text-xs font-semibold text-text-ink">
              {isLoading ? "Loading..." : displayName}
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