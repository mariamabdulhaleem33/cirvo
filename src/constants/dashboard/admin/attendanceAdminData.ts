import type {
  AdminAttendanceRecord,
  AttendanceStatus,
} from "@/types/dashboard/attendance";

export const INITIAL_ATTENDANCE_RECORDS: AdminAttendanceRecord[] = [
  {
    id: "att-1",
    memberName: "Omar Haddad",
    initials: "OH",
    avatarBg: "#6366f1",
    role: "mentor",
    team: "Frontend",
    scheduled: "9:00 AM – 1:00 PM",
    firstJoin: "9:58 AM",
    countedLatenessMin: 0,
    connectedLabel: "3h 40m",
    connectedRatio: 0.85,
    disconnects: 0,
    status: "on_time",
  },
  {
    id: "att-2",
    memberName: "Sara Nabil",
    initials: "SN",
    avatarBg: "#2563eb",
    role: "student",
    team: "Frontend",
    scheduled: "9:00 AM – 1:00 PM",
    firstJoin: "10:12 AM",
    countedLatenessMin: 2,
    connectedLabel: "3h 11m",
    connectedRatio: 0.72,
    disconnects: 3,
    status: "late",
  },
  {
    id: "att-3",
    memberName: "Youssef Kamal",
    initials: "YK",
    avatarBg: "#0d9488",
    role: "student",
    team: "Backend",
    scheduled: "10:00 AM – 2:00 PM",
    firstJoin: "10:25 AM",
    countedLatenessMin: 0,
    connectedLabel: "3h 26m",
    connectedRatio: 0.78,
    disconnects: 2,
    status: "on_time",
  },
  {
    id: "att-4",
    memberName: "Laila Mansour",
    initials: "LM",
    avatarBg: "#78350f",
    role: "mentor",
    team: "UI/UX",
    scheduled: "10:00 AM – 2:00 PM",
    firstJoin: "12:55 PM",
    countedLatenessMin: 0,
    connectedLabel: "2h 30m",
    connectedRatio: 0.58,
    disconnects: 4,
    status: "pending_review",
  },
  {
    id: "att-5",
    memberName: "Karim Saeed",
    initials: "KS",
    avatarBg: "#dc2626",
    role: "student",
    team: "Backend",
    scheduled: "10:00 AM – 2:00 PM",
    firstJoin: "1:15 PM",
    countedLatenessMin: 15,
    connectedLabel: "2h 37m",
    connectedRatio: 0.62,
    disconnects: 0,
    status: "late",
  },
  {
    id: "att-6",
    memberName: "Mariam Tarek",
    initials: "MT",
    avatarBg: "#64748b",
    role: "student",
    team: "Frontend",
    scheduled: "2:00 PM – 6:00 PM",
    firstJoin: null,
    countedLatenessMin: 0,
    connectedLabel: "—",
    connectedRatio: 0.45,
    disconnects: 0,
    status: "excused",
  },
  {
    id: "att-7",
    memberName: "Dina Fouad",
    initials: "DF",
    avatarBg: "#4f46e5",
    role: "student",
    team: "UI/UX",
    scheduled: "6:00 PM – 10:00 PM",
    firstJoin: "7:10 PM",
    countedLatenessMin: 60,
    connectedLabel: "1h 35m",
    connectedRatio: 0.35,
    disconnects: 0,
    status: "absent",
  },
];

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

export function exportAttendanceCsv(
  records: AdminAttendanceRecord[],
  selectedDate: string,
) {
  const header = [
    "Member",
    "Role",
    "Team",
    "Scheduled",
    "First join",
    "Counted lateness (min)",
    "Connected",
    "Disconnects",
    "Status",
  ];
  const rows = records.map((r) => [
    r.memberName,
    r.role,
    r.team,
    r.scheduled,
    r.firstJoin ?? "—",
    String(r.countedLatenessMin),
    r.connectedLabel,
    String(r.disconnects),
    r.status,
  ]);
  const csv = [header, ...rows]
    .map((line) =>
      line.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(","),
    )
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `attendance-${selectedDate}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function buildAttendanceCsvText(
  records: AdminAttendanceRecord[],
): string {
  const header = [
    "member",
    "team",
    "scheduled_start",
    "first_join",
    "counted_lateness_min",
    "connected_min",
    "disconnects",
    "status",
  ];

  const rows = records.map((r) => {
    const scheduledStart = r.scheduled.split("–")[0]?.trim() ?? r.scheduled;
    const connectedMin =
      r.connectedLabel === "—"
        ? "0"
        : String(
            r.connectedLabel.split(" ").reduce((total, part) => {
              if (part.endsWith("h"))
                return total + Number(part.replace("h", "")) * 60;
              if (part.endsWith("m"))
                return total + Number(part.replace("m", ""));
              return total;
            }, 0),
          );

    return [
      r.memberName,
      r.team,
      scheduledStart,
      r.firstJoin ?? "",
      String(r.countedLatenessMin),
      connectedMin,
      String(r.disconnects),
      r.status.replace("_", ""),
    ];
  });

  return [header.join(","), ...rows.map((row) => row.join(","))].join("\n");
}
