import AttendanceMemberCell from "@/components/dashboard/attendance/AttendanceMemberCell";
import { useSettings } from "@/context/useSettings";
import AttendanceStatusBadge from "@/components/dashboard/attendance/AttendanceStatusBadge";
import type { AdminAttendanceRecord } from "@/types/dashboard/attendance";

interface AdminAttendanceTableProps {
  records: AdminAttendanceRecord[];
  onAdjust: (record: AdminAttendanceRecord) => void;
}

export default function AdminAttendanceTable({
  records,
  onAdjust,
}: AdminAttendanceTableProps) {
  const { t } = useSettings();

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-230 border-collapse text-start">
        <thead>
          <tr className="bg-[#f1f5f9] dark:bg-white/5 text-xs font-medium text-text-sub">
            <th className="py-3 px-4 rounded-s-xl">{t("Member", "العضو")}</th>
            <th className="py-3 px-3">{t("Team", "الفريق")}</th>
            <th className="py-3 px-3">{t("Scheduled", "المجدول")}</th>
            <th className="py-3 px-3">{t("First join", "أول انضمام")}</th>
            <th className="py-3 px-3">{t("Counted lateness", "التأخير المحسوب")}</th>
            <th className="py-3 px-3">{t("Connected", "المتصل")}</th>
            <th className="py-3 px-3">{t("Disconnects", "الانقطاعات")}</th>
            <th className="py-3 px-3">{t("Status", "الحالة")}</th>
            <th className="py-3 px-4 rounded-e-xl text-end" />
          </tr>
        </thead>
        <tbody className="divide-y divide-[#eef2f7] dark:divide-white/5">
          {records.length === 0 ? (
            <tr>
              <td
                colSpan={9}
                className="py-8 text-center text-sm text-text-sub"
              >
                {t("No attendance records match the selected filters.", "لا توجد سجلات حضور مطابقة للفلاتر المحددة.")}
              </td>
            </tr>
          ) : (
            records.map((row) => (
              <tr key={row.id} className="hover:bg-[#fafcff] dark:hover:bg-white/5">
                <td className="py-3.5 px-3">
                  <AttendanceMemberCell
                    name={row.memberName}
                    initials={row.initials}
                    avatarBg={row.avatarBg}
                    subtitle={row.role === "mentor" ? t("Mentor", "منتور") : t("Student", "طالب")}
                  />
                </td>
                <td className="py-3.5 px-3 text-sm text-text-ink">
                  {row.team}
                </td>
                <td className="py-3.5 px-3 text-xs text-text-sub whitespace-nowrap">
                  {row.scheduled}
                </td>
                <td className="py-3.5 px-3 text-xs text-text-sub whitespace-nowrap tabular-nums">
                  {row.firstJoin ?? "—"}
                </td>
                <td
                  className={`py-3.5 px-3 text-sm tabular-nums ${
                    row.countedLatenessMin > 0
                      ? "font-semibold text-[#d97706]"
                      : "text-text-sub"
                  }`}
                >
                  {row.countedLatenessMin}
                </td>
                <td className="py-3.5 px-3">
                  <div className="w-32 space-y-1.5">
                    <p className="text-xs font-medium text-text-ink tabular-nums">
                      {row.connectedLabel}
                    </p>
                    <div className="h-1.5 w-full rounded-full bg-[#e2e8f0] dark:bg-white/10 overflow-hidden">
                      <div
                        style={{
                          width: `${Math.round(row.connectedRatio * 100)}%`,
                        }}
                        className="h-full rounded-full bg-button-gradient"
                      />
                    </div>
                  </div>
                </td>
                <td className="py-3.5 px-3 text-sm text-text-sub tabular-nums">
                  {row.disconnects}
                </td>
                <td className="py-3.5 px-3">
                  <AttendanceStatusBadge status={row.status} />
                </td>
                <td className="py-3.5 px-4 text-end">
                  <div className="inline-flex flex-col items-end gap-1">
                    <button
                      type="button"
                      onClick={() => onAdjust(row)}
                      disabled={row.adjustable === false}
                      title={
                        row.adjustable === false
                          ? row.status === "pending_review"
                            ? t(
                                "Available after the backend finalizes the attendance record",
                                "يتاح بعد أن يعتمد الباك إند سجل الحضور النهائي",
                              )
                            : row.status === "upcoming"
                              ? t("Available after a final attendance record exists", "يتاح بعد وجود سجل حضور نهائي")
                              : t("No attendance record is attached yet", "لا يوجد سجل حضور مرتبط بعد")
                          : t("Correct this finalized attendance record", "تصحيح سجل الحضور النهائي")
                      }
                      className="h-9 px-4 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-white/5 text-xs font-medium text-text-ink hover:bg-[#f8fafc] dark:hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {t("Adjust", "تعديل")}
                    </button>
                    {row.adjustable === false && (
                      <p className="max-w-32 text-[10px] leading-tight text-text-sub">
                        {row.status === "pending_review"
                          ? t("Awaiting verification", "بانتظار اعتماد الباك")
                          : row.status === "upcoming"
                            ? t("Not started", "لم تبدأ")
                            : t("No final record", "لا يوجد سجل نهائي")}
                      </p>
                    )}
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
