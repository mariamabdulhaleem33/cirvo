import AttendanceMemberCell from "@/components/dashboard/attendance/AttendanceMemberCell";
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
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-230 border-collapse text-left">
        <thead>
          <tr className="bg-[#f1f5f9] text-xs font-medium text-text-sub">
            <th className="py-3 px-4 rounded-l-xl">Member</th>
            <th className="py-3 px-3">Team</th>
            <th className="py-3 px-3">Scheduled</th>
            <th className="py-3 px-3">First join</th>
            <th className="py-3 px-3">Counted lateness</th>
            <th className="py-3 px-3">Connected</th>
            <th className="py-3 px-3">Disconnects</th>
            <th className="py-3 px-3">Status</th>
            <th className="py-3 px-4 rounded-r-xl text-right" />
          </tr>
        </thead>
        <tbody className="divide-y divide-[#eef2f7]">
          {records.length === 0 ? (
            <tr>
              <td
                colSpan={9}
                className="py-8 text-center text-sm text-text-sub"
              >
                No attendance records match the selected filters.
              </td>
            </tr>
          ) : (
            records.map((row) => (
              <tr key={row.id} className="hover:bg-[#fafcff]">
                <td className="py-3.5 px-3">
                  <AttendanceMemberCell
                    name={row.memberName}
                    initials={row.initials}
                    avatarBg={row.avatarBg}
                    subtitle={row.role === "mentor" ? "Mentor" : "Student"}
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
                    <div className="h-1.5 w-full rounded-full bg-[#e2e8f0] overflow-hidden">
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
                <td className="py-3.5 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => onAdjust(row)}
                    className="h-9 px-4 rounded-xl border border-[#dce3ef] bg-white text-xs font-medium text-text-ink hover:bg-[#f8fafc] transition-colors cursor-pointer"
                  >
                    Adjust
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
