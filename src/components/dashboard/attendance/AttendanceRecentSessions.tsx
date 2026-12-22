import AttendanceStatusBadge from "@/components/dashboard/attendance/AttendanceStatusBadge";
import type { AttendanceSessionRow } from "@/types/dashboard/attendance";

interface AttendanceRecentSessionsProps {
  sessions: AttendanceSessionRow[];
  showReviewStatus?: boolean;
}

export default function AttendanceRecentSessions({
  sessions,
  showReviewStatus = false,
}: AttendanceRecentSessionsProps) {
  return (
    <div className="rounded-3xl border border-[#e8ecf5] bg-white p-5 sm:p-6 space-y-4 min-w-0">
      <h2 className="text-base font-bold text-text-ink">Recent sessions</h2>

      <div className="divide-y divide-[#eef2f7]">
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
                  <span className="h-1.5 w-1.5 rounded-full bg-[#2563eb]" />
                  Review request sent
                </span>
              ) : (
                !(showReviewStatus && session.status === "late") && (
                  <AttendanceStatusBadge status={session.status} />
                )
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}