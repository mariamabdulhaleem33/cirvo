import { useSettings } from "@/context/SettingsContext";
import { ATTENDANCE_STATUS_LABELS } from "@/i18n/dashboardStrings";
import type { AttendanceStatus } from "@/types/dashboard/attendance";

const STATUS_STYLES: Record<
  AttendanceStatus,
  { dotClass: string; badgeClass: string }
> = {
  on_time: {
    dotClass: "bg-[#10b981]",
    badgeClass: "bg-[#ecfdf5] text-[#059669] dark:bg-[#059669]/20 dark:text-[#34d399]",
  },
  late: {
    dotClass: "bg-[#d97706]",
    badgeClass: "bg-[#fef3c7] text-[#b45309] dark:bg-[#b45309]/20 dark:text-[#fbbf24]",
  },
  absent: {
    dotClass: "bg-[#ef4444]",
    badgeClass: "bg-[#fee2e2] text-[#dc2626] dark:bg-[#dc2626]/20 dark:text-[#f87171]",
  },
  partial: {
    dotClass: "bg-[#2563eb]",
    badgeClass: "bg-[#dbeafe] text-[#1d4ed8] dark:bg-[#1d4ed8]/20 dark:text-[#60a5fa]",
  },
  excused: {
    dotClass: "bg-[#3b82f6]",
    badgeClass: "bg-[#eff6ff] text-[#2563eb] dark:bg-[#2563eb]/20 dark:text-[#60a5fa]",
  },
  pending_review: {
    dotClass: "bg-[#ea580c]",
    badgeClass: "bg-[#ffedd5] text-[#c2410c] dark:bg-[#c2410c]/20 dark:text-[#fb923c]",
  },
  upcoming: {
    dotClass: "bg-[#64748b]",
    badgeClass: "bg-[#f1f5f9] text-[#475569] dark:bg-white/10 dark:text-slate-300",
  },
};

interface AttendanceStatusBadgeProps {
  status: AttendanceStatus;
}

export default function AttendanceStatusBadge({
  status,
}: AttendanceStatusBadgeProps) {
  const { language } = useSettings();
  const styles = STATUS_STYLES[status];
  const label = ATTENDANCE_STATUS_LABELS[language][status] ?? status;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${styles.badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${styles.dotClass}`} />
      {label}
    </span>
  );
}
