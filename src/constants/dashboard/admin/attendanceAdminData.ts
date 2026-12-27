import type { AttendanceStatus } from "@/types/dashboard/attendance";

interface AttendanceSummaryItem {
  status: AttendanceStatus;
  label: string;
  dot: string;
  pill: string;
}

const SUMMARY_STYLES: Record<
  AttendanceStatus,
  { dot: string; pill: string }
> = {
  on_time: { dot: "bg-[#10b981]", pill: "bg-[#ecfdf5] text-[#059669] dark:bg-[#059669]/20 dark:text-[#34d399]" },
  late: { dot: "bg-[#d97706]", pill: "bg-[#fef3c7] text-[#b45309] dark:bg-[#b45309]/20 dark:text-[#fbbf24]" },
  absent: { dot: "bg-[#ef4444]", pill: "bg-[#fee2e2] text-[#dc2626] dark:bg-[#dc2626]/20 dark:text-[#f87171]" },
  partial: { dot: "bg-[#2563eb]", pill: "bg-[#dbeafe] text-[#1d4ed8] dark:bg-[#1d4ed8]/20 dark:text-[#60a5fa]" },
  excused: { dot: "bg-[#3b82f6]", pill: "bg-[#eff6ff] text-[#2563eb] dark:bg-[#2563eb]/20 dark:text-[#60a5fa]" },
  pending_review: { dot: "bg-[#ea580c]", pill: "bg-[#ffedd5] text-[#c2410c] dark:bg-[#c2410c]/20 dark:text-[#fb923c]" },
  upcoming: { dot: "bg-[#64748b]", pill: "bg-[#f1f5f9] text-[#475569] dark:bg-white/10 dark:text-slate-300" },
};

const SUMMARY_LABELS: Record<"en" | "ar", Record<AttendanceStatus, string>> = {
  en: {
    on_time: "On time",
    late: "Late",
    absent: "Absent",
    partial: "Partial",
    excused: "Excused",
    pending_review: "Pending review",
    upcoming: "Upcoming",
  },
  ar: {
    on_time: "في الموعد",
    late: "متأخر",
    absent: "غائب",
    partial: "جزئي",
    excused: "بعذر",
    pending_review: "قيد المراجعة",
    upcoming: "قادمة",
  },
};

const SUMMARY_ORDER: AttendanceStatus[] = [
  "on_time",
  "late",
  "absent",
  "partial",
  "excused",
  "pending_review",
  "upcoming",
];

export const ATTENDANCE_SUMMARY_ITEMS: {
  en: AttendanceSummaryItem[];
  ar: AttendanceSummaryItem[];
} = {
  en: SUMMARY_ORDER.map((status) => ({
    status,
    label: SUMMARY_LABELS.en[status],
    ...SUMMARY_STYLES[status],
  })),
  ar: SUMMARY_ORDER.map((status) => ({
    status,
    label: SUMMARY_LABELS.ar[status],
    ...SUMMARY_STYLES[status],
  })),
};
