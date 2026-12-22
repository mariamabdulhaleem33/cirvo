import Btn from "@/components/ui/Btn";
import type {
  StudentDirectoryRecord,
  WeekCellState,
} from "@/types/dashboard/admin/studentsDirectory";
import { Link } from "react-router-dom";

interface StudentDetailDrawerProps {
  student: StudentDirectoryRecord | null;
  onOpenReport: (student: StudentDirectoryRecord) => void;
  onSendMessage: (student: StudentDirectoryRecord) => void;
}

const CELL_COLOR: Record<WeekCellState, string> = {
  on_time: "bg-[#10b981]",
  late: "bg-[#d97706]",
  absent: "bg-[#ef4444]",
};

export default function StudentDetailDrawer({
  student,
  // onOpenReport,
  // onSendMessage,
}: StudentDetailDrawerProps) {
  if (!student) return null;

  return (
    <aside className="rounded-3xl border border-[#e8ecf5] bg-white p-5 sm:p-6 space-y-5 self-start">
      <div className="flex items-center gap-3.5">
        <div
          style={{ backgroundColor: student.avatarBg }}
          className="h-12 w-12 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0"
        >
          {student.initials}
        </div>
        <div className="min-w-0">
          <h2 className="text-base font-bold text-text-ink truncate">
            {student.name}
          </h2>
          <p className="text-xs text-text-sub truncate">
            Student, {student.cohort} cohort
          </p>
          <span className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#059669]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10b981]" />
            On track
          </span>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-y-2.5 text-xs border-t border-[#f1f5f9] pt-4">
        <dt className="text-text-sub">Mentor</dt>
        <dd className="text-right font-medium text-text-ink">
          {student.mentor}
        </dd>

        <dt className="text-text-sub">Mobile</dt>
        <dd className="text-right font-medium text-text-ink tabular-nums">
          {student.mobile}
        </dd>

        <dt className="text-text-sub">Joined</dt>
        <dd className="text-right font-medium text-text-ink">
          {student.joinedLabel}
        </dd>

        <dt className="text-text-sub">Last seen</dt>
        <dd className="text-right font-medium text-text-ink">
          {student.lastSeenLabel}
        </dd>
      </dl>

      <div className="grid grid-cols-3 gap-2 border-t border-[#f1f5f9] pt-4 text-center">
        <div>
          <p className="text-base font-bold text-text-ink tabular-nums">
            {student.attendanceRate}%
          </p>
          <p className="text-[11px] text-text-sub">Attendance</p>
        </div>
        <div>
          <p className="text-base font-bold text-text-ink tabular-nums">
            {student.connectedHours}h
          </p>
          <p className="text-[11px] text-text-sub">Connected</p>
        </div>
        <div>
          <p className="text-base font-bold text-text-ink tabular-nums">
            {student.lateCount}
          </p>
          <p className="text-[11px] text-text-sub">Late</p>
        </div>
      </div>

      <div className="space-y-2.5 border-t border-[#f1f5f9] pt-4">
        <p className="text-xs font-semibold text-text-ink">Last 4 weeks</p>
        <div className="space-y-1.5">
          {student.lastFourWeeks.map((week, rIdx) => (
            <div key={rIdx} className="grid grid-cols-7 gap-1.5">
              {week.map((state, cIdx) => (
                <span
                  key={cIdx}
                  className={`h-3.5 rounded-sm ${CELL_COLOR[state]}`}
                />
              ))}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-3 text-[11px] text-text-sub pt-1">
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10b981]" />
            On time
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-[#d97706]" />
            Late
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ef4444]" />
            Absent
          </span>
        </div>
      </div>

      <div className="space-y-2 flex flex-col gap-2 pt-1">
        <Link to={"/admin/reports"}>
          <Btn type="main" label="Open student report" />
        </Link>

        <Btn
          type="secondary"
          LinkLabel="Send message"
          LinkTo="/admin/messages"
        />
      </div>
    </aside>
  );
}
