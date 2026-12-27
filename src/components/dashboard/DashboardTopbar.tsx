import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Bell, Calendar, LogOut, Menu, Moon, Sun } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNotificationsQuery, useScheduledSessionsQuery } from "@/hooks/queries/useOrgQueries";
import { notificationsService } from "@/services/messaging.service";
import { getSavedOrgId } from "@/lib/auth";
import { DASHBOARD_TOPBAR_BY_ROLE } from "@/constants/dashboard/navigation";
import { useLocalized, useSettings } from "@/context/useSettings";
import { getInitials, useCurrentUserQuery } from "@/hooks/queries/useCurrentUser";
import { useNow } from "@/hooks/useNow";
import type { UserRole } from "@/types/auth";
import Btn from "../ui/Btn";
import { formatCompactDate, formatReadableDate, toLocalIsoDate } from "@/lib/overviewDate";
import { OVERVIEW_META } from "@/constants/dashboard/admin/overviewData";
import AdminGlobalSearch from "@/components/dashboard/admin/AdminGlobalSearch";

interface DashboardTopbarProps {
  role: UserRole;
  unreadNotificationsCount?: number;
  onOpenSidebar?: () => void;
}

export default function DashboardTopbar({
  role,
  unreadNotificationsCount = 0,
  onOpenSidebar,
}: DashboardTopbarProps) {

  const { isDark, toggleTheme, toggleLanguage, isRtl, language, t } =
    useSettings();
  const config = useLocalized(DASHBOARD_TOPBAR_BY_ROLE[role]);
  const { data: currentUser, isLoading } = useCurrentUserQuery();

  const isSessionRole = role === "mentor" || role === "student";
  const ownMembershipId = currentUser?.activeMembership?.id;
  const todayIso = toLocalIsoDate(new Date());
  const todaySessionsQuery = useScheduledSessionsQuery(
    {
      from: todayIso,
      to: todayIso,
      ...(ownMembershipId ? { membership_id: ownMembershipId } : {}),
    },
    isSessionRole,
  );
  const now = useNow();
  const sessionChip = useMemo<{ label: string; variant: "warning" | "primary" } | null>(() => {
    if (!isSessionRole) return config.sessionChip ?? null;
    const sessions = (todaySessionsQuery.data?.data ?? [])
      .filter((s) => s.state === "scheduled" && s.starts_at && s.ends_at)
      .sort((a, b) => (a.starts_at ?? "").localeCompare(b.starts_at ?? ""));

    const live = sessions.find((s) => {
      const start = new Date(s.starts_at!).getTime();
      const end = new Date(s.ends_at!).getTime();
      return start <= now && now < end;
    });
    if (live) {
      return { label: t("Session live now", "الجلسة شغالة الآن"), variant: "warning" };
    }

    const next = sessions.find((s) => new Date(s.starts_at!).getTime() > now);
    if (!next) return null;

    const diffMin = Math.max(1, Math.round((new Date(next.starts_at!).getTime() - now) / 60000));
    if (diffMin <= 60) {
      return {
        label: t(`Session starts in ${diffMin} min`, `الجلسة تبدأ خلال ${diffMin} دقيقة`),
        variant: "warning",
      };
    }
    const time = new Date(next.starts_at!).toLocaleTimeString(
      language === "ar" ? "ar-EG" : "en-US",
      { hour: "numeric", minute: "2-digit" },
    );
    return { label: t(`Your session · ${time}`, `جلستك · ${time}`), variant: "primary" };
  }, [isSessionRole, config.sessionChip, todaySessionsQuery.data, now, t, language]);

  const orgId = getSavedOrgId();
  const notificationsQuery = useNotificationsQuery();
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement | null>(null);
  const queryClient = useQueryClient();

  const notifications = notificationsQuery.data?.data ?? [];
  const unread = notifications.filter((n) => !n.read_at);
  const computedUnread = unread.length;

  const apiUnread = (
    notificationsQuery.data as { meta?: { unread?: number } } | undefined
  )?.meta?.unread;
  const liveUnread = typeof apiUnread === "number" ? apiUnread : computedUnread;

  const markAllMutation = useMutation({
    mutationFn: () => {
      if (!orgId) return Promise.resolve();
      return notificationsService.markRead(orgId, unread.map((n) => n.id));
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  const dateLineText = useMemo(() => {
    const todayIso = toLocalIsoDate();
    const fallback =
      language === "ar" ? OVERVIEW_META.dateLine.ar : OVERVIEW_META.dateLine.en;
    return formatReadableDate(todayIso, language) || fallback;
  }, [language]);

  const compactDateLineText = useMemo(
    () => formatCompactDate(toLocalIsoDate(), language, true),
    [language],
  );
  const narrowDateLineText = useMemo(
    () => formatCompactDate(toLocalIsoDate(), language, false),
    [language],
  );

  const displayName = currentUser?.name ?? t("User", "مستخدم");
  const displayInitials = currentUser?.initials ?? getInitials(displayName);
  const displayRole = currentUser?.role ?? role;
  const avatarColor = currentUser?.avatar?.color;

  return (
    <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between gap-2 border-b border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary px-2 min-[360px]:px-3 sm:px-6 sm:gap-4 py-2 sm:py-0">
      <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden sm:gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label={t("Open menu", "فتح القائمة")}
          className="lg:hidden w-9 h-9 rounded-lg border border-[#e2e8f0] dark:border-white/15 flex items-center justify-center text-text-sub hover:text-text-ink cursor-pointer shrink-0"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="min-w-0 flex-1 overflow-hidden">
          <h1 className="truncate text-sm font-bold leading-tight text-text-ink">
            {config.title}
          </h1>
          <div className="flex min-w-0 items-center gap-2 overflow-hidden text-[11px] text-text-sub">
            <span className="truncate hidden sm:inline lg:hidden xl:inline">
              {currentUser?.organizationName}
            </span>
            <span aria-hidden="true" className="hidden sm:inline lg:hidden xl:inline">
              •
            </span>
            <span
              className="flex min-w-0 max-w-full items-center gap-1 overflow-hidden font-medium text-text-sub"
              title={dateLineText}
            >
              <Calendar className="h-3 w-3 shrink-0 text-[#4f46e5] dark:text-[#8b9aff]" />
              <span className="block min-w-0 truncate whitespace-nowrap min-[360px]:hidden">
                {narrowDateLineText}
              </span>
              <span className="hidden min-w-0 truncate whitespace-nowrap min-[360px]:block">
                {compactDateLineText}
              </span>
            </span>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 min-[360px]:gap-2 sm:gap-3">
        {config.showSearch && <AdminGlobalSearch />}

        {sessionChip && (
          <span
            className={`hidden xl:inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium ${
              sessionChip.variant === "warning"
                ? "bg-[#fff7ed] dark:bg-[#c26a1a]/20 text-[#c26a1a] dark:text-[#f5a45f]"
                : "bg-[#eef0ff] dark:bg-[#4f46e5]/20 text-[#4f46e5] dark:text-[#8b9aff]"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                sessionChip.variant === "warning"
                  ? "bg-[#f59e0b]"
                  : "bg-[#4f46e5]"
              }`}
            />
            {sessionChip.label}
          </span>
        )}

        {config.enterOfficeTo && (
          <>
            <Link
              to={config.enterOfficeTo}
              aria-label={t("Enter office", "ادخل المكتب")}
              title={t("Enter office", "ادخل المكتب")}
              className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#e2e8f0] dark:border-white/15 text-text-sub hover:text-text-ink hover:bg-[#f1f5f9] dark:hover:bg-white/5 sm:flex xl:hidden"
            >
              <LogOut className="h-4 w-4" />
            </Link>
            <Link to={config.enterOfficeTo} className="hidden shrink-0 xl:block">
              <Btn
                type="main"
                label={t("Enter office", "ادخل المكتب")}
                ico={<LogOut className="w-4 h-4" />}
              />
            </Link>
          </>
        )}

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

        <div ref={notifRef} className="relative shrink-0">
          <button
            type="button"
            aria-label={t("Notifications", "الإشعارات")}
            onClick={() => setNotifOpen((v) => !v)}
            className="relative w-9 h-9 rounded-lg border border-[#e2e8f0] dark:border-white/15 flex items-center justify-center text-text-sub hover:text-text-ink cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {(unreadNotificationsCount || liveUnread) > 0 && (
              <span className="min-w-4 h-4 px-1 rounded-full bg-[#ef4444] text-white text-[9px] font-bold absolute -top-1.5 -end-1.5 flex items-center justify-center">
                {unreadNotificationsCount || liveUnread}
              </span>
            )}
          </button>

          {notifOpen && (
            <>
              <button
                type="button"
                aria-hidden
                tabIndex={-1}
                className="fixed inset-0 z-40 cursor-default"
                onClick={() => setNotifOpen(false)}
              />
              <div className="absolute inset-e-0 top-11 z-50 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-[#0b132b] shadow-2xl overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-[#eef2f7] dark:border-white/10">
                  <p className="text-sm font-bold text-text-ink dark:text-white">
                    {t("Notifications", "الإشعارات")}
                  </p>
                  {computedUnread > 0 && (
                    <button
                      type="button"
                      onClick={() => markAllMutation.mutate()}
                      className="text-[11px] font-semibold text-[#2563eb] hover:underline cursor-pointer"
                    >
                      {t("Mark all read", "اقرأ الكل")}
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notificationsQuery.isLoading ? (
                    <p className="py-8 text-center text-xs text-text-sub">
                      {t("Loading…", "يتم التحميل")}
                    </p>
                  ) : notifications.length === 0 ? (
                    <p className="py-8 text-center text-xs text-text-sub">
                      {t("No notifications yet.", "لا توجد إشعارات بعد.")}
                    </p>
                  ) : (
                    notifications.slice(0, 12).map((n) => {
                      const data = (n.data ?? {}) as Record<string, unknown>;
                      const text =
                        (data.message as string | undefined) ??
                        [String(n.type ?? "").replace(/[._]/g, " "), data.room, data.guest]
                          .filter(Boolean)
                          .join(" · ");
                      return (
                        <div
                          key={n.id}
                          className={`px-4 py-3 border-b border-[#f4f7fb] dark:border-white/5 last:border-0 ${
                            n.read_at ? "opacity-60" : ""
                          }`}
                        >
                          <p className="text-xs font-medium text-text-ink dark:text-white leading-relaxed">
                            {text}
                          </p>
                          <p className="text-[10px] text-text-sub mt-0.5">
                            {n.created_at
                              ? new Date(n.created_at).toLocaleString(
                                  language === "ar" ? "ar-EG" : "en-US",
                                  { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" },
                                )
                              : ""}
                          </p>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </>
          )}
        </div>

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
