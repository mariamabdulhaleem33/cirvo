import { ATTENDANCE_SUMMARY_ITEMS } from "@/constants/dashboard/admin/attendanceAdminData";
import type {
  AttendanceStatus,
  AttendanceTeam,
} from "@/types/dashboard/attendance";

interface AttendanceFiltersBarProps {
  selectedDate: string;
  teamFilter: "all" | AttendanceTeam;
  roleFilter: "all" | "mentor" | "student";
  statusFilter: "all" | AttendanceStatus;
  onDateChange: (value: string) => void;
  onTeamChange: (value: "all" | AttendanceTeam) => void;
  onRoleChange: (value: "all" | "mentor" | "student") => void;
  onStatusChange: (value: "all" | AttendanceStatus) => void;
}

export default function AttendanceFiltersBar({
  selectedDate,
  teamFilter,
  roleFilter,
  statusFilter,
  onDateChange,
  onTeamChange,
  onRoleChange,
  onStatusChange,
}: AttendanceFiltersBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <input
        type="date"
        value={selectedDate}
        onChange={(e) => onDateChange(e.target.value)}
        className="h-10 rounded-xl border border-[#dce3ef] bg-white px-3 text-sm text-text-ink focus:outline-none focus:border-[#2589f5]"
      />

      <select
        value={teamFilter}
        onChange={(e) => onTeamChange(e.target.value as "all" | AttendanceTeam)}
        className="h-10 rounded-xl border border-[#dce3ef] bg-white px-3 text-sm text-text-ink focus:outline-none focus:border-[#2589f5]"
      >
        <option value="all">All teams</option>
        <option value="Frontend">Frontend</option>
        <option value="Backend">Backend</option>
        <option value="UI/UX">UI/UX</option>
      </select>

      <select
        value={roleFilter}
        onChange={(e) =>
          onRoleChange(e.target.value as "all" | "mentor" | "student")
        }
        className="h-10 rounded-xl border border-[#dce3ef] bg-white px-3 text-sm text-text-ink focus:outline-none focus:border-[#2589f5]"
      >
        <option value="all">All roles</option>
        <option value="mentor">Mentor</option>
        <option value="student">Student</option>
      </select>

      <select
        value={statusFilter}
        onChange={(e) =>
          onStatusChange(e.target.value as "all" | AttendanceStatus)
        }
        className="h-10 rounded-xl border border-[#dce3ef] bg-white px-3 text-sm text-text-ink focus:outline-none focus:border-[#2589f5]"
      >
        <option value="all">All status</option>
        {ATTENDANCE_SUMMARY_ITEMS.map((item) => (
          <option key={item.status} value={item.status}>
            {item.label}
          </option>
        ))}
      </select>
    </div>
  );
}
