import type { MentorAttendanceStats, MentorStudentAttendanceRecord } from "@/types/dashboard/attendance";

export const INITIAL_STUDENTS_ATTENDANCE: MentorStudentAttendanceRecord[] = [
  {
    id: "st-1",
    studentName: "Sara Nabil",
    initials: "SN",
    avatarBg: "#2563eb",
    schedule: "6:00 PM – 10:00 PM",
    firstJoin: "6:07 PM",
    latenessLabel: "0",
    connectedLabel: "3h 40m",
    connectedMinutes: 220,
    status: "on_time",
  },
  {
    id: "st-2",
    studentName: "Mariam Tarek",
    initials: "MT",
    avatarBg: "#7c3aed",
    schedule: "6:00 PM – 10:00 PM",
    firstJoin: null,
    latenessLabel: "—",
    connectedLabel: "—",
    connectedMinutes: 0,
    status: "excused",
  },
  {
    id: "st-3",
    studentName: "Ziad Morsy",
    initials: "ZM",
    avatarBg: "#d97706",
    schedule: "6:00 PM – 10:00 PM",
    firstJoin: "6:22 PM",
    latenessLabel: "12 min",
    connectedLabel: "3h 18m",
    connectedMinutes: 198,
    status: "late",
  },
  {
    id: "st-4",
    studentName: "Salma Reda",
    initials: "SR",
    avatarBg: "#dc2626",
    schedule: "6:00 PM – 10:00 PM",
    firstJoin: null,
    latenessLabel: "—",
    connectedLabel: "—",
    connectedMinutes: 0,
    status: "absent",
  },
  {
    id: "st-5",
    studentName: "Nour Hassan",
    initials: "NH",
    avatarBg: "#0f766e",
    schedule: "6:00 PM – 10:00 PM",
    firstJoin: "6:05 PM",
    latenessLabel: "0",
    connectedLabel: "1h 35m",
    connectedMinutes: 95,
    status: "partial",
  },
  {
    id: "st-6",
    studentName: "Farida Ali",
    initials: "FA",
    avatarBg: "#b45309",
    schedule: "6:00 PM – 10:00 PM",
    firstJoin: "6:18 PM",
    latenessLabel: "8 min",
    connectedLabel: "3h 30m",
    connectedMinutes: 210,
    status: "late",
  },
  {
    id: "st-7",
    studentName: "Youssef Kamal",
    initials: "YK",
    avatarBg: "#0284c7",
    schedule: "6:00 PM – 10:00 PM",
    firstJoin: "5:59 PM",
    latenessLabel: "0",
    connectedLabel: "3h 55m",
    connectedMinutes: 235,
    status: "on_time",
  },
  {
    id: "st-8",
    studentName: "Ahmed Samir",
    initials: "AS",
    avatarBg: "#0d9488",
    schedule: "6:00 PM – 10:00 PM",
    firstJoin: "6:01 PM",
    latenessLabel: "0",
    connectedLabel: "3h 48m",
    connectedMinutes: 228,
    status: "on_time",
  },
];

export function buildMentorAttendanceCsvText(
  records: MentorStudentAttendanceRecord[]
): string {
  const header = [
    "student",
    "schedule",
    "first_join",
    "lateness",
    "connected",
    "status",
  ];
  const rows = records.map((r) => [
    r.studentName,
    r.schedule,
    r.firstJoin ?? "",
    r.latenessLabel,
    r.connectedLabel,
    r.status.replace("_", ""),
  ]);
  return [header.join(","), ...rows.map((row) => row.join(","))].join("\n");
}

export function computeMentorAttendanceStats(
  records: MentorStudentAttendanceRecord[]
): MentorAttendanceStats {
  const present = records.filter(
    (r) => r.status === "on_time" || r.status === "late" || r.status === "partial"
  ).length;
  const late = records.filter((r) => r.status === "late").length;
  const absent = records.filter((r) => r.status === "absent").length;

  const connectedRows = records.filter((r) => r.connectedMinutes > 0);
  const avgMinutes = connectedRows.length
    ? Math.round(
        connectedRows.reduce((sum, r) => sum + r.connectedMinutes, 0) /
          connectedRows.length
      )
    : 0;

  return {
    total: records.length,
    present,
    late,
    absent,
    avgConnected: `${Math.floor(avgMinutes / 60)}h ${avgMinutes % 60}m`,
  };
}

import type {
  AttendanceKpiItem,
  AttendanceSessionRow,
  StudentCalendarDay,
} from "@/types/dashboard/attendance";

export const MENTOR_ATTENDANCE_META = {
  title: "My attendance",
  subtitle: "Your attendance and punctuality across hosted sessions.",
  monthLabel: "December 2026",
};

export const MENTOR_ATTENDANCE_KPIS: AttendanceKpiItem[] = [
  {
    id: "punctuality-rate",
    label: "Punctuality rate",
    value: "96%",
    note: "▲ 2%",
    featured: true,
  },
  {
    id: "sessions-attended",
    label: "Sessions attended",
    value: "22 / 23",
  },
  {
    id: "avg-lateness",
    label: "Avg. lateness",
    value: "1 min",
  },
  {
    id: "connected-hours",
    label: "Connected hours",
    value: "84h",
  },
];

export const MENTOR_ATTENDANCE_CALENDAR_DAYS: StudentCalendarDay[] = [
  { day: 1, status: "on_time" },
  { day: 2, status: "on_time", isToday: true },
  { day: 3, status: "on_time" },
  { day: 4, status: "late" },
  { day: 5, status: "on_time" },
  { day: 6 },
  { day: 7, status: "on_time" },
  { day: 8, status: "on_time" },
  { day: 9, status: "on_time" },
  { day: 10, status: "absent" },
  { day: 11, status: "on_time" },
  { day: 12, status: "on_time" },
  { day: 13 },
  { day: 14, status: "on_time" },
  { day: 15, status: "on_time" },
  { day: 16, status: "late" },
  { day: 17, status: "on_time" },
  { day: 18, status: "on_time" },
  { day: 19, status: "partial" },
  { day: 20, status: "on_time" },
  { day: 21, status: "on_time" },
  { day: 22 },
  { day: 23, status: "excused" },
  { day: 24, status: "on_time" },
  { day: 25, status: "on_time" },
  { day: 26, status: "on_time" },
  { day: 27 },
  { day: 28 },
  { day: 29 },
  { day: 30 },
  { day: 31 },
];

export const MENTOR_RECENT_SESSIONS: AttendanceSessionRow[] = [
  {
    id: "m-1",
    title: "Frontend cohort, 9:00 AM",
    dateLabel: "Nov 29",
    status: "on_time",
  },
  {
    id: "m-2",
    title: "Office hours, 2:00 PM",
    dateLabel: "Nov 28",
    status: "on_time",
  },
  {
    id: "m-3",
    title: "Frontend cohort, 9:00 AM",
    dateLabel: "Nov 28",
    status: "late",
    badgeText: "Late 4 min",
  },
  {
    id: "m-4",
    title: "Project review, 6:00 PM",
    dateLabel: "Nov 26",
    status: "on_time",
  },
  {
    id: "m-5",
    title: "Frontend cohort, 6:00 PM",
    dateLabel: "Nov 25",
    status: "excused",
  },
];