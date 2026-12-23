import { ATTENDANCE_SUMMARY_ITEMS } from "@/constants/dashboard/admin/attendanceAdminData";
import { useLocalized, useSettings } from "@/context/SettingsContext";
import type {
  AttendanceStatus,
  AttendanceTeam,
} from "@/types/dashboard/attendance";

interface AttendanceFiltersBarProps {
  selectedDate: string;
  teamFilter: "all" | AttendanceTeam;
  teamOptions?: string[];
  roleFilter: "all" | "mentor" | "student";
  statusFilter: "all" | AttendanceStatus;
  onDateChange: (value: string) => void;
  onTeamChange: (value: "all" | AttendanceTeam) => void;
  onRoleChange: (value: "all" | "mentor" | "student") => void;
  onStatusChange: (value: "all" | AttendanceStatus) => void;
}

const selectClass =
  "h-10 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-white/5 px-3 text-sm text-text-ink focus:outline-none focus:border-[#2589f5] max-w-full";

export default function AttendanceFiltersBar({
  selectedDate,
  teamFilter,
  roleFilter,
  statusFilter,
  onDateChange,
  onTeamChange,
  onRoleChange,
  onStatusChange,
  teamOptions,
}: AttendanceFiltersBarProps) {
  const summaryItems = useLocalized(ATTENDANCE_SUMMARY_ITEMS);
  const { t } = useSettings();

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <input
        type="date"
        value={selectedDate}
        onChange={(e) => onDateChange(e.target.value)}
        className={selectClass}
      />

      <select
        value={teamFilter}
        onChange={(e) => onTeamChange(e.target.value as "all" | AttendanceTeam)}
        className={selectClass}
      >
        <option value="all">{t("All teams", "كل الفرق")}</option>
        {(teamOptions ?? []).map((team) => (
          <option key={team} value={team}>{team}</option>
        ))}
      </select>

      <select
        value={roleFilter}
        onChange={(e) =>
          onRoleChange(e.target.value as "all" | "mentor" | "student")
        }
        className={selectClass}
      >
        <option value="all">{t("All roles", "كل الأدوار")}</option>
        <option value="mentor">{t("Mentor", "منتور")}</option>
        <option value="student">{t("Student", "طالب")}</option>
      </select>

      <select
        value={statusFilter}
        onChange={(e) =>
          onStatusChange(e.target.value as "all" | AttendanceStatus)
        }
        className={selectClass}
      >
        <option value="all">{t("All statuses", "كل الحالات")}</option>
        {summaryItems.map((item) => (
          <option key={item.status} value={item.status}>
            {item.label}
          </option>
        ))}
      </select>
    </div>
  );
}
