import { ATTENDANCE_SUMMARY_ITEMS } from "@/constants/dashboard/admin/attendanceAdminData";
import { useLocalized } from "@/context/SettingsContext";
import type { AttendanceStatus } from "@/types/dashboard/attendance";

interface AttendanceSummaryGridProps {
  counts: Record<AttendanceStatus, number>;
  activeStatus: "all" | AttendanceStatus;
  onToggleStatus: (status: AttendanceStatus) => void;
}

export default function AttendanceSummaryGrid({
  counts,
  activeStatus,
  onToggleStatus,
}: AttendanceSummaryGridProps) {
  const summaryItems = useLocalized(ATTENDANCE_SUMMARY_ITEMS);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-4">
      {summaryItems.map((item) => (
        <button
          key={item.status}
          type="button"
          onClick={() => onToggleStatus(item.status)}
          className={`bg-bg-secondary text-start rounded-2xl p-3 sm:p-2 transition-colors cursor-pointer ${
            activeStatus === item.status
              ? "border border-text-hint"
              : "border-none"
          }`}
        >
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${item.pill}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${item.dot}`} />
            {item.label}
          </span>
          <p className="mt-2.5 text-2xl font-bold text-text-ink tabular-nums">
            {counts[item.status]}
          </p>
        </button>
      ))}
    </div>
  );
}
