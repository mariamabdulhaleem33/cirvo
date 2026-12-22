import AttendanceMemberCell from "@/components/dashboard/attendance/AttendanceMemberCell";
import AttendanceStatusBadge from "@/components/dashboard/attendance/AttendanceStatusBadge";
import type { MentorStudentAttendanceRecord } from "@/types/dashboard/attendance";

interface MentorAttendanceTableProps {
  records: MentorStudentAttendanceRecord[];
  onRequestEdit: (record: MentorStudentAttendanceRecord) => void;
}

export default function MentorAttendanceTable({
  records,
  onRequestEdit,
}: MentorAttendanceTableProps) {
  return (
    <div className="rounded-3xl border border-[#e8ecf5] bg-white p-4 sm:p-5">
      <div className="overflow-x-auto">
        <table className="w-full min-w-190 border-collapse text-left">
          <thead>
            <tr className="bg-[#f1f5f9] text-xs font-medium text-text-sub">
              <th className="py-3 px-4 rounded-l-xl">Student</th>
              <th className="py-3 px-3">Schedule</th>
              <th className="py-3 px-3">First join</th>
              <th className="py-3 px-3">Lateness</th>
              <th className="py-3 px-3">Connected</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-4 rounded-r-xl text-right" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eef2f7]">
            {records.map((row) => (
              <tr key={row.id} className="hover:bg-[#fafcff]">
                <td className="py-3.5 px-4">
                  <AttendanceMemberCell
                    name={row.studentName}
                    initials={row.initials}
                    avatarBg={row.avatarBg}
                    subtitle="Student"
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
                <td className="py-3.5 px-4 text-right">
                  <button
                    type="button"
                    disabled={row.editRequested}
                    onClick={() => onRequestEdit(row)}
                    className={`h-9 px-4 rounded-xl border text-xs font-medium transition-colors ${
                      row.editRequested
                        ? "border-[#e2e8f0] bg-[#f8fafc] text-text-sub cursor-default"
                        : "border-[#dce3ef] bg-white text-text-ink hover:bg-[#f8fafc] cursor-pointer"
                    }`}
                  >
                    {row.editRequested ? "Requested" : "Request edit"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}