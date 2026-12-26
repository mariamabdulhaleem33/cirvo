import type { UserRole } from "@/types/auth";

export type AttendanceStatus =
  | "on_time"
  | "late"
  | "absent"
  | "partial"
  | "excused"
  | "pending_review"
  | "upcoming";

export type AttendanceTeam = string;

export interface AdminAttendanceRecord {
  id: string;
  memberName: string;
  initials: string;
  avatarBg: string;
  role: Extract<UserRole, "mentor" | "student">;
  team: AttendanceTeam;
  scheduled: string;
  firstJoin: string | null;
  countedLatenessMin: number;
  connectedLabel: string;
  connectedRatio: number; // 0 to 1 for the progress bar
  disconnects: number;
  status: AttendanceStatus;
  note?: string;
  /** False when the session has no attendance record yet (upcoming) — nothing to correct. */
  adjustable?: boolean;
}

export interface MentorStudentAttendanceRecord {
  id: string;
  studentName: string;
  initials: string;
  avatarBg: string;
  schedule: string;
  firstJoin: string | null;
  latenessLabel: string;
  connectedLabel: string;
  connectedMinutes: number;
  status: AttendanceStatus;
  /** False when the row has no real attendance record yet (upcoming) — nothing to dispute. */
  adjustable?: boolean;
  editRequested?: boolean;
}

export interface MentorAttendanceStats {
  total: number;
  present: number;
  late: number;
  absent: number;
  avgConnected: string;
}

export type AttendancePeriod = "this_month" | "last_month";

export interface StudentCalendarDay {
  day: number | null;
  status?: AttendanceStatus;
  isToday?: boolean;
}

export interface StudentSessionItem {
  id: string;
  title: string;
  dateLabel: string;
  status: AttendanceStatus;
  badgeText?: string;
  /** False when the row has no real attendance record yet (upcoming) — nothing to dispute. */
  adjustable?: boolean;
  reviewSent?: boolean;
}

export interface StudentPeriodData {
  monthLabel: string;
  attendanceRate: number;
  rateNote: string;
  onTime: number;
  late: number;
  absent: number;
  excused: number;
  calendarDays: StudentCalendarDay[];
  recentSessions: StudentSessionItem[];
}

export interface AttendanceKpiItem {
  id: string;
  label: string;
  value: string | number;
  note?: string;
  featured?: boolean;
  tone?: "default" | "success" | "warning" | "danger" | "muted";
}

export interface AttendanceSessionRow {
  id: string;
  title: string;
  dateLabel: string;
  status: AttendanceStatus;
  badgeText?: string; // مثال: "Late 4 min" أو "On time"
  /** False when the row has no real attendance record yet — nothing to dispute. */
  adjustable?: boolean;
  reviewSent?: boolean;
}

export interface AttendanceCalendarConfig {
  monthLabel: string;
  days: StudentCalendarDay[];
}