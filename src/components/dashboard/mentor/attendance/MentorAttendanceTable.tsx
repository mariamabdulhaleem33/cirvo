import AttendanceMemberCell from "@/components/dashboard/attendance/AttendanceMemberCell";
import AttendanceStatusBadge from "@/components/dashboard/attendance/AttendanceStatusBadge";
import type { MentorStudentAttendanceRecord } from "@/types/dashboard/attendance";
import { useSettings } from "@/context/SettingsContext";

interface MentorAttendanceTableProps {
  records: MentorStudentAttendanceRecord[];
  onRequestEdit: (record: MentorStudentAttendanceRecord) => void;
}

export default function MentorAttendanceTable({
  records,
  onRequestEdit,
}: MentorAttendanceTableProps) {
  const { t } = useSettings();

  return (
    <div className="rounded-3xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-4 sm:p-5">
      <div className="overflow-x-auto">
        <table className="w-full min-w-190 border-collapse text-start">
          <thead>
            <tr className="bg-[#f1f5f9] dark:bg-white/5 text-xs font-medium text-text-sub">
              <th className="py-3 px-4 rounded-s-xl">{t("Student", "طالب")}</th>
              <th className="py-3 px-3">{t("Schedule", "الجدول")}</th>
              <th className="py-3 px-3">{t("First join", "أول انضمام")}</th>
              <th className="py-3 px-3">{t("Lateness", "التأخير")}</th>
              <th className="py-3 px-3">{t("Connected", "المتصل")}</th>
              <th className="py-3 px-3">{t("Status", "الحالة")}</th>
              <th className="py-3 px-4 rounded-e-xl text-end" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eef2f7] dark:divide-white/5">
            {records.map((row) => (
              <tr key={row.id} className="hover:bg-[#fafcff] dark:hover:bg-white/5">
                <td className="py-3.5 px-4">
                  <AttendanceMemberCell
                    name={row.studentName}
                    initials={row.initials}
                    avatarBg={row.avatarBg}
                    subtitle={t("Student", "طالب")}
                  />
                </td>
                <td className="py-3.5 px-3 text-xs text-text-ink whitespace-nowrap">
                  {row.schedule}
                </td>
                <td className="py-3.5 px-3 text-xs text-text-sub whitespace-nowrap tabular-nums">
                  {row.firstJoin ?? "—"}
                </td>
                <td className="py-3.5 px-3 text-xs text-text-ink tabular-nums">
                  {row.latenessLabel}
                </td>
                <td className="py-3.5 px-3 text-xs text-text-ink tabular-nums">
                  {row.connectedLabel}
                </td>
                <td className="py-3.5 px-3">
                  <AttendanceStatusBadge status={row.status} />
                </td>
                <td className="py-3.5 px-4 text-end">
                  {row.adjustable === false ? (
                    <span className="text-xs text-text-sub">—</span>
                  ) : (
                    <button
                      type="button"
                      disabled={row.editRequested}
                      onClick={() => onRequestEdit(row)}
                      className={`h-9 px-4 rounded-xl border text-xs font-medium transition-colors ${
                        row.editRequested
                          ? "border-[#e2e8f0] dark:border-white/15 bg-[#f8fafc] dark:bg-white/5 text-text-sub cursor-default"
                          : "border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary text-text-ink hover:bg-[#f8fafc] dark:bg-white/5 cursor-pointer"
                      }`}
                    >
                      {row.editRequested
                        ? t("Requested", "تم الطلب")
                        : t("Request edit", "اطلب تعديل")}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}