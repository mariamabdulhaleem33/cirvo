import AttendanceStatusBadge from "@/components/dashboard/attendance/AttendanceStatusBadge";
import type { AttendanceSessionRow } from "@/types/dashboard/attendance";
import { useSettings } from "@/context/SettingsContext";

interface AttendanceRecentSessionsProps {
  sessions: AttendanceSessionRow[];
  showReviewStatus?: boolean;
  /** When set, rows backed by a real attendance record offer a review action. */
  onRequestReview?: (session: AttendanceSessionRow) => void;
}

export default function AttendanceRecentSessions({
  sessions,
  showReviewStatus = false,
  onRequestReview,
}: AttendanceRecentSessionsProps) {
  const { t } = useSettings();

  return (
    <div className="rounded-3xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-5 sm:p-6 space-y-4 min-w-0">
      <h2 className="text-base font-bold text-text-ink">{t("Recent sessions", "الجلسات الأخيرة")}</h2>

      <div className="divide-y divide-[#eef2f7] dark:divide-white/5">
        {sessions.map((session) => (
          <div
            key={session.id}
            className="py-3.5 first:pt-1 last:pb-1 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="min-w-0 space-y-0.5">
              <p className="text-sm font-medium text-text-ink truncate">
                {session.title}
              </p>
              <p className="text-xs text-text-sub">{session.dateLabel}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {session.badgeText && session.status === "late" && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fef3c7] px-2.5 py-1 text-xs font-medium text-[#b45309]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#d97706]" />
                  {session.badgeText}
                </span>
              )}

              {showReviewStatus && session.reviewSent ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eff6ff] px-2.5 py-1 text-xs font-medium text-[#2563eb]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#2563eb]" />{t("Review request sent", "تم إرسال طلب المراجعة")}</span>
              ) : (
                <>
                  {!(showReviewStatus && session.status === "late") && (
                    <AttendanceStatusBadge status={session.status} />
                  )}
                  {showReviewStatus &&
                    onRequestReview &&
                    session.adjustable !== false &&
                    session.status !== "upcoming" && (
                      <button
                        type="button"
                        onClick={() => onRequestReview(session)}
                        className="text-xs font-medium text-[#2563eb] hover:underline cursor-pointer"
                      >
                        {t("Request review", "اطلب مراجعة")}
                      </button>
                    )}
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}