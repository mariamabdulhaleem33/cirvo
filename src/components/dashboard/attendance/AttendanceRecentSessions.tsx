import AttendanceStatusBadge from "@/components/dashboard/attendance/AttendanceStatusBadge";
import type { AttendanceSessionRow } from "@/types/dashboard/attendance";
import { useSettings } from "@/context/useSettings";
import { isFinalAttendanceStatus } from "@/lib/attendanceMapping";

interface AttendanceRecentSessionsProps {
  sessions: AttendanceSessionRow[];
  showReviewStatus?: boolean;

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
        {sessions.length === 0 ? (
          <p className="py-8 text-center text-xs text-text-sub">
            {t("No sessions in this period.", "لا توجد جلسات في هذه الفترة.")}
          </p>
        ) : (
          sessions.map((session) => {
            const canRequestReview =
              showReviewStatus &&
              Boolean(onRequestReview) &&
              session.adjustable === true &&
              isFinalAttendanceStatus(session.status);

            return (
              <div
                key={session.id}
                className="py-3.5 first:pt-1 last:pb-1 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-medium text-text-ink truncate">{session.title}</p>
                  <p className="text-xs text-text-sub">{session.dateLabel}</p>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 shrink-0">
                  {session.badgeText && session.status === "late" ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fef3c7] px-2.5 py-1 text-xs font-medium text-[#b45309]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#d97706]" />
                      {session.badgeText}
                    </span>
                  ) : (
                    <AttendanceStatusBadge status={session.status} />
                  )}

                  {showReviewStatus && session.reviewSent ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eff6ff] px-2.5 py-1 text-[11px] font-medium text-[#2563eb]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#2563eb]" />
                      {t("Review sent", "تم طلب المراجعة")}
                    </span>
                  ) : canRequestReview ? (
                    <button
                      type="button"
                      onClick={() => onRequestReview?.(session)}
                      className="text-xs font-medium text-[#2563eb] hover:underline cursor-pointer"
                    >
                      {t("Request review", "اطلب مراجعة")}
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
