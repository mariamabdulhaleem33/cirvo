import AttendanceMemberCell from "@/components/dashboard/attendance/AttendanceMemberCell";
import type { MemberReportRow } from "@/types/dashboard/admin/reports";
import { useSettings } from "@/context/SettingsContext";

interface ReportsByMemberTableProps {
  rows: MemberReportRow[];
}

export default function ReportsByMemberTable({
  rows,
}: ReportsByMemberTableProps) {
  const { t } = useSettings();

  return (
    <div className="rounded-3xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-5 sm:p-6 space-y-4">
      <h2 className="text-sm font-bold text-text-ink">{t("By member", "حسب العضو")}</h2>

      <div className="overflow-x-auto">
        <table className="w-full min-w-195 border-collapse text-start">
          <thead>
            <tr className="bg-[#f8fafc] dark:bg-white/5 text-xs font-medium text-text-sub">
              <th className="py-3 px-4 rounded-s-xl">{t("Member", "العضو")}</th>
              <th className="py-3 px-3">{t("Role", "الدور")}</th>
              <th className="py-3 px-3">{t("Sessions", "الجلسات")}</th>
              <th className="py-3 px-3">{t("Punctuality", "الالتزام بالمواعيد")}</th>
              <th className="py-3 px-3">{t("Avg. lateness", "متوسط التأخير")}</th>
              <th className="py-3 px-3">{t("Connected / scheduled", "المتصل / المجدول")}</th>
              <th className="py-3 px-4 rounded-e-xl">{t("Left early", "غادر مبكرًا")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eef2f7] dark:divide-white/5">
            {rows.map((row) => (
              <tr key={row.id} className="hover:bg-[#fafcff] dark:hover:bg-white/5">
                <td className="py-3 px-4">
                  <AttendanceMemberCell
                    name={row.name}
                    initials={row.initials}
                    avatarBg={row.avatarBg}
                    subtitle={row.track}
                  />
                </td>
                <td className="py-3 px-3 text-xs font-medium text-text-ink">
                  {row.role}
                </td>
                <td className="py-3 px-3 text-xs text-text-ink tabular-nums">
                  {row.sessionsLabel}
                </td>
                <td className="py-3 px-3">
                  <div className="flex items-center gap-2.5 min-w-30">
                    <div className="h-1.5 flex-1 rounded-full bg-[#e2e8f0] dark:bg-white/10 overflow-hidden">
                      <div
                        style={{ width: `${row.punctuality ?? 0}%` }}
                        className="h-full rounded-full bg-linear-to-r from-[#6c63ff] via-[#2589f5] to-[#06b6d4]"
                      />
                    </div>
                    <span className="text-xs font-medium text-text-ink tabular-nums w-8">
                      {row.punctuality == null ? "—" : `${row.punctuality}%`}
                    </span>
                  </div>
                </td>
                <td className="py-3 px-3 text-xs text-text-ink tabular-nums">
                  {row.avgLateness}
                </td>
                <td className="py-3 px-3 text-xs text-text-ink tabular-nums">
                  {row.connectedLabel}
                </td>
                <td className="py-3 px-4 text-xs text-text-ink tabular-nums">
                  {row.leftEarly}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}