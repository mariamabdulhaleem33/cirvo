import { Search } from "lucide-react";
import AttendanceMemberCell from "@/components/dashboard/attendance/AttendanceMemberCell";
import type {
  StudentDirectoryRecord,
  StudentHealthStatus,
  StudentTrackFilter,
} from "@/types/dashboard/admin/studentsDirectory";

interface StudentsDirectoryTableProps {
  students: StudentDirectoryRecord[];
  selectedId: string;
  onSelect: (student: StudentDirectoryRecord) => void;
  trackFilter: StudentTrackFilter;
  onTrackFilterChange: (track: StudentTrackFilter) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

const TRACKS: StudentTrackFilter[] = ["all", "Frontend", "Backend", "UI/UX"];

const STATUS_BADGE: Record<
  StudentHealthStatus,
  { pill: string; dot: string; label: string }
> = {
  on_track: {
    pill: "bg-[#ecfdf5] text-[#059669]",
    dot: "bg-[#10b981]",
    label: "On track",
  },
  below_min: {
    pill: "bg-[#fef2f2] text-[#dc2626]",
    dot: "bg-[#ef4444]",
    label: "Below min.",
  },
  watching: {
    pill: "bg-[#fffbeb] text-[#d97706]",
    dot: "bg-[#f59e0b]",
    label: "Watching",
  },
  under_review: {
    pill: "bg-[#eff6ff] text-[#2563eb]",
    dot: "bg-[#3b82f6]",
    label: "Under review",
  },
};

export default function StudentsDirectoryTable({
  students,
  selectedId,
  onSelect,
  trackFilter,
  onTrackFilterChange,
  searchQuery,
  onSearchChange,
}: StudentsDirectoryTableProps) {
  return (
    <div className="rounded-3xl border border-[#e8ecf5] bg-white p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-[#e8ecf5] bg-[#f8fafc] p-1 gap-1">
          {TRACKS.map((track) => (
            <button
              key={track}
              type="button"
              onClick={() => onTrackFilterChange(track)}
              className={`h-8 px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                trackFilter === track
                  ? "bg-white text-text-ink shadow-xs"
                  : "text-text-sub hover:text-text-ink"
              }`}
            >
              {track === "all" ? "All" : track}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-56">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search students"
            className="h-9 w-full rounded-xl border border-[#dce3ef] bg-white pl-3 pr-9 text-xs text-text-ink placeholder:text-text-sub focus:outline-none focus:border-[#2589f5]"
          />
          <Search className="w-3.5 h-3.5 text-text-sub pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"/>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-165 border-collapse text-left">
          <thead>
            <tr className="border-b border-[#eef2f7] text-xs font-medium text-text-sub">
              <th className="py-2.5 px-3">Student</th>
              <th className="py-2.5 px-2">Cohort</th>
              <th className="py-2.5 px-2">Mentor</th>
              <th className="py-2.5 px-2">Attendance</th>
              <th className="py-2.5 px-2">Late</th>
              <th className="py-2.5 px-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f1f5f9]">
            {students.map((student) => {
              const isSelected = student.id === selectedId;
              const badge = STATUS_BADGE[student.status];
              const barColor =
                student.attendanceRate >= 84
                  ? "bg-[#10b981]"
                  : student.attendanceRate >= 80
                    ? "bg-[#f59e0b]"
                    : "bg-[#ef4444]";

              return (
                <tr
                  key={student.id}
                  onClick={() => onSelect(student)}
                  className={`transition-colors cursor-pointer ${
                    isSelected ? "bg-[#eef0ff]" : "hover:bg-[#fafcff]"
                  }`}
                >
                  <td className="py-3 px-3 rounded-l-xl">
                    <AttendanceMemberCell avatarBg="{student.avatarBg}" initials="{student.initials}" name="{student.name}" subtitle="{student.mobile}"/>
                  </td>
                  <td className="py-3 px-2 text-xs text-text-ink whitespace-nowrap">
                    {student.cohort}
                  </td>
                  <td className="py-3 px-2 text-xs text-text-sub whitespace-nowrap">
                    {student.mentor}
                  </td>
                  <td className="py-3 px-2">
                    <div className="flex items-center gap-2 min-w-24">
                      <span className="text-xs font-semibold text-text-ink tabular-nums">
                        {student.attendanceRate}%
                      </span>
                      <div className="h-1.5 flex-1 rounded-full bg-[#e2e8f0] overflow-hidden">
                        <div
                          style={{ width: `${student.attendanceRate}%` }}
                          className={`h-full rounded-full ${barColor}`}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-2 text-xs text-text-ink tabular-nums">
                    {student.lateCount}
                  </td>
                  <td className="py-3 px-3 rounded-r-xl whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${badge.pill}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
                      {badge.label}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}