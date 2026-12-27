import { Link, NavLink, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ChevronsUpDown, LogOut, X } from "lucide-react";
import Logo from "@/assets/images/Logo.png";
import {
  DASHBOARD_NAV_BY_ROLE,
  ICON_MAP,
} from "@/constants/dashboard/navigation";
import { useLocalized, useSettings } from "@/context/useSettings";
import { useLogoutMutation } from "@/hooks/queries/useAuth";
import {
  getInitials,
  useCurrentUserQuery,
} from "@/hooks/queries/useCurrentUser";
import {
  useAttendanceReviewCountQuery,
  useDriveQuery,
  useUnreadMessagesCountQuery,
} from "@/hooks/queries/useOrgQueries";
import { usePlatformOpenContactCountQuery } from "@/hooks/queries/usePlatformQueries";
import { clearSavedOrgId } from "@/lib/auth";
import type { UserRole } from "@/types/auth";

interface DashboardSidebarProps {
  role: UserRole;
  onLogout?: () => void | Promise<void>;
  mobileOpen?: boolean;
  onClose?: () => void;
}

export default function DashboardSidebar({
  role,
  onLogout,
  mobileOpen = false,
  onClose,
}: DashboardSidebarProps) {
  const navigate = useNavigate();
  const logoutMutation = useLogoutMutation();
  const { data: currentUser } = useCurrentUserQuery();
  const { t } = useSettings();
  const groups = useLocalized(DASHBOARD_NAV_BY_ROLE[role]) ?? [];

  const unreadMessagesQuery = useUnreadMessagesCountQuery();
  const attendanceReviewQuery = useAttendanceReviewCountQuery(
    role === "admin" || role === "mentor",
  );
  const drive = useDriveQuery(role === "admin").data;
  const openContactMessagesQuery = usePlatformOpenContactCountQuery(role === "platform");
  const unreadMessages = unreadMessagesQuery.data ?? 0;
  const attendanceReview = attendanceReviewQuery.data ?? 0;
  const openContactMessages = openContactMessagesQuery.data ?? 0;

  const liveBadge = (to: string, icon: string): number | undefined => {
    if (icon === "messages") return unreadMessages > 0 ? unreadMessages : undefined;
    if (to === "/admin/attendance" || to === "/mentor/student-attendance") {
      return attendanceReview > 0 ? attendanceReview : undefined;
    }
    if (to === "/platform/contact-messages") {
      return openContactMessages > 0 ? openContactMessages : undefined;
    }
    return undefined;
  };

  const orgName =
    role === "platform"
      ? t("Cirvo Platform", "منصة Cirvo")
      : currentUser?.organizationName ?? "Mentorship HQ";
  const timezone =
    role === "platform"
      ? t("Global administration", "إدارة عامة")
      : currentUser?.timezone ?? "Africa/Cairo";
  const userName = currentUser?.name ?? "User";
  const userInitials = currentUser?.initials ?? getInitials(userName);
  const avatarColor = currentUser?.avatar?.color;
  const displayRole = currentUser?.role ?? role;

  const handleLogoutClick = async () => {
    if (logoutMutation.isPending) return;

    try {
      await logoutMutation.mutateAsync();
      toast.success(t("Signed out successfully.", "تم تسجيل الخروج بنجاح."));
    } catch (err) {
      const apiErr = err as { message?: string };
      toast.error(
        apiErr.message ?? t("Signed out locally.", "تم تسجيل الخروج محليًا.")
      );
    } finally {
      clearSavedOrgId();
      await onLogout?.();
      navigate("/auth/signin", { replace: true });
    }
  };

  const sidebarContent = (
    <>
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <Link to="/" className="shrink-0 block" onClick={onClose}>
            <img src={Logo} className="w-25" alt="cirvo Logo" />
          </Link>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label={t("Close menu", "إغلاق القائمة")}
              className="lg:hidden w-8 h-8 rounded-lg flex items-center justify-center text-text-sub hover:text-text-ink hover:bg-[#f1f5f9] dark:hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <button
          type="button"
          className="w-full rounded-xl border border-[#e5e7eb] dark:border-white/10 px-3 py-2.5 flex items-center justify-between hover:bg-[#f8fafc] dark:hover:bg-white/5 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-lg bg-[#eef2ff] dark:bg-[#4f46e5]/20 text-[#4f46e5] dark:text-[#8b9aff] text-xs font-bold flex items-center justify-center shrink-0">
              {getInitials(orgName)}
            </span>
            <div className="min-w-0 text-start">
              <p className="text-xs font-bold text-text-ink truncate">
                {orgName}
              </p>
              <p className="text-[11px] text-text-sub truncate capitalize">
                {displayRole} · {timezone}
              </p>
            </div>
          </div>
          <ChevronsUpDown className="w-4 h-4 text-text-sub shrink-0" />
        </button>

        <nav className="space-y-4">
          {groups.map((group, groupIdx) => (
            <div key={groupIdx} className="space-y-1">
              {group.title && (
                <p className="px-3 pb-1 text-[11px] font-semibold text-text-ink/80">
                  {group.title}
                </p>
              )}

              {group.items.map((item) => {
                const Icon = ICON_MAP[item.icon];

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                        isActive
                          ? "bg-[#eef0ff] dark:bg-[#4f46e5]/20 text-text-hint"
                          : "text-text-sub hover:bg-[#f8fafc] dark:hover:bg-white/5 hover:text-text-ink"
                      }`
                    }
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0 stroke-[1.75]" />
                      <span className="truncate">{item.label}</span>
                    </span>

                    {(() => {
                      const badge = liveBadge(item.to, item.icon);
                      return typeof badge === "number" ? (
                        <span className="rounded-full bg-[#fff1e6] dark:bg-[#c26a1a]/20 text-[#c26a1a] dark:text-[#f5a45f] px-2 py-0.5 text-[10px] font-semibold shrink-0">
                          {badge}
                        </span>
                      ) : null;
                    })()}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      <div className="p-4 space-y-3 border-t border-[#f1f5f9] dark:border-white/10 bg-white dark:bg-transparent">
        {drive && (
          <Link
            to="/admin/recordings"
            onClick={onClose}
            className="block rounded-xl border border-[#e5e7eb] dark:border-white/10 bg-[#fafafa] dark:bg-white/5 p-3 space-y-1"
          >
            <p className="text-[11px] font-semibold text-text-ink flex items-center gap-1.5">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  drive.state === "connected"
                    ? "bg-[#1e8e3e]"
                    : drive.state === "disconnected"
                      ? "bg-[#94a3b8]"
                      : "bg-[#ef4444]"
                }`}
              />
              {drive.state === "connected"
                ? t("Google Drive connected", "Google Drive متصل")
                : drive.state === "disconnected"
                  ? t("Google Drive not connected", "Google Drive غير متصل")
                  : t("Google Drive needs attention", "Google Drive يحتاج إلى انتباه")}
            </p>
            <p className="text-[10px] text-text-sub leading-relaxed">
              {drive.state === "connected"
                ? t(
                    `Recordings upload automatically to ${drive.folder_name ?? "Drive"}.`,
                    `تُرفَع التسجيلات تلقائيًا إلى ${drive.folder_name ?? "Drive"}.`,
                  )
                : drive.state === "disconnected"
                  ? t("Connect it to record meetings.", "اربطه لتتمكن من تسجيل الاجتماعات.")
                  : t("Reconnect it to resume uploads.", "أعد ربطه لاستئناف الرفع.")}
            </p>
          </Link>
        )}

        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                avatarColor
                  ? "text-white"
                  : "bg-[#eef0ff] dark:bg-[#4f46e5]/20 text-[#4f46e5] dark:text-[#8b9aff]"
              }`}
              style={avatarColor ? { backgroundColor: avatarColor } : undefined}
            >
              {userInitials}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-text-ink truncate">
                {userName}
              </p>
              <p className="text-[10px] text-text-sub capitalize">
                {displayRole}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogoutClick}
            disabled={logoutMutation.isPending}
            aria-label={t("Sign out", "تسجيل الخروج")}
            className="p-1.5 rounded-lg text-text-sub hover:bg-[#f1f5f9] dark:hover:bg-white/10 hover:text-text-ink disabled:opacity-50 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </>
  );

  return (
    <>
      {                     }
      <aside className="hidden lg:flex w-50 shrink-0 border-e border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary flex-col justify-between sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {                   }
      <div
        className={`lg:hidden fixed inset-0 z-40 transition-opacity duration-200 ${
          mobileOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        <div
          aria-hidden="true"
          onClick={onClose}
          className="absolute inset-0 bg-black/40"
        />
        <aside
          className={`absolute inset-y-0 start-0 w-64 max-w-[85vw] bg-white dark:bg-bg-secondary flex flex-col justify-between shadow-xl transition-transform duration-200 ${
            mobileOpen
              ? "translate-x-0"
              : "-translate-x-full rtl:translate-x-full"
          }`}
        >
          {sidebarContent}
        </aside>
      </div>
    </>
  );
}
