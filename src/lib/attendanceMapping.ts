import type { ApiAttendanceSession } from "@/types/api";
import type {
  AttendanceStatus,
  StudentCalendarDay,
  StudentSessionItem,
} from "@/types/dashboard/attendance";

/** Build the monthly calendar + KPIs + recent-sessions list from real attendance sessions. */

const VALID_STATUSES: AttendanceStatus[] = [
  "on_time",
  "late",
  "absent",
  "partial",
  "excused",
  "pending_review",
  "upcoming",
];

/** When a day has several sessions, the calendar shows the worst outcome. */
const DAY_PRIORITY: Record<AttendanceStatus, number> = {
  absent: 6,
  late: 5,
  partial: 4,
  pending_review: 3,
  on_time: 2,
  excused: 1,
  upcoming: 0,
};

/** Local (not UTC) ISO date — UTC flips "today" hours early for EG time. */
function localIsoDay(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function normalizeStatus(status?: string): AttendanceStatus {
  return VALID_STATUSES.includes(status as AttendanceStatus)
    ? (status as AttendanceStatus)
    : "pending_review";
}

export function fmtTime(iso: string | null | undefined, language: "en" | "ar"): string | null {
  if (!iso) return null;
  return new Date(iso).toLocaleTimeString(language === "ar" ? "ar-EG" : "en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function fmtDateLabel(iso: string | undefined, language: "en" | "ar"): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString(language === "ar" ? "ar-EG" : "en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function connectedLabel(seconds: number | undefined, language: "en" | "ar"): string {
  const s = seconds ?? 0;
  if (s <= 0) return "—";
  const h = Math.floor(s / 3600);
  const m = Math.round((s % 3600) / 60);
  if (language === "ar") return h > 0 ? `${h} س ${m} د` : `${m} د`;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export interface MonthAttendance {
  monthLabel: string;
  days: StudentCalendarDay[];
  onTime: number;
  late: number;
  absent: number;
  excused: number;
  attended: number;
  total: number;
  attendanceRate: number;
  avgLateMin: number;
  connectedHours: number;
  recentSessions: StudentSessionItem[];
}

export function buildMonthAttendance(
  sessions: ApiAttendanceSession[],
  year: number,
  month: number, // 1-based
  language: "en" | "ar",
): MonthAttendance {
  const byDate = new Map<string, AttendanceStatus>();
  const todayIso = localIsoDay(new Date());

  let onTime = 0;
  let late = 0;
  let absent = 0;
  let excused = 0;
  let attended = 0;
  let total = 0;
  let lateSecondsSum = 0;
  let connectedSum = 0;

  const recent: (StudentSessionItem & { sortKey: string })[] = [];

  for (const s of sessions) {
    const date = (s.local_date ?? s.date ?? "").slice(0, 10);
    const status = normalizeStatus(s.status);
    if (date) {
      const prev = byDate.get(date);
      if (!prev || DAY_PRIORITY[status] > DAY_PRIORITY[prev]) {
        byDate.set(date, status);
      }
    }

    // Only sessions that already happened carry an outcome; "upcoming"
    // (future) and "pending_review" (unverified) rows don't count.
    const countable = status !== "pending_review" && status !== "upcoming";
    if (countable) {
      total++;
      if (status === "on_time") onTime++;
      if (status === "late") late++;
      if (status === "absent") absent++;
      if (status === "excused") excused++;
      if (status !== "absent") attended++;
      lateSecondsSum += s.counted_late_seconds ?? 0;
      connectedSum += s.connected_seconds ?? 0;
    }

    const lateMin = Math.round((s.counted_late_seconds ?? 0) / 60);
    recent.push({
      id: s.attendance_session_id ?? s.id ?? `${date}-${s.schedule_name ?? ""}`,
      title: s.schedule_name ?? "Session",
      dateLabel: fmtDateLabel(s.starts_at ?? date, language),
      status,
      badgeText:
        status === "late" && lateMin > 0
          ? language === "ar"
            ? `متأخر ${lateMin} د`
            : `Late ${lateMin} min`
          : undefined,
      // Only rows backed by a real attendance record can be disputed.
      adjustable: Boolean(s.attendance_session_id ?? s.id),
      sortKey: s.starts_at ?? (date ? `${date}T00:00:00` : ""),
    });
  }

  // Newest first — by the real timestamp, not the localized label text.
  recent.sort((a, b) => b.sortKey.localeCompare(a.sortKey));
  const recentSessions: StudentSessionItem[] = recent.map((item) => ({
    id: item.id,
    title: item.title,
    dateLabel: item.dateLabel,
    status: item.status,
    badgeText: item.badgeText,
    adjustable: item.adjustable,
  }));

  // Calendar: day cells for the month + trailing fillers to complete the grid
  const daysInMonth = new Date(year, month, 0).getDate();
  const days: StudentCalendarDay[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const status = byDate.get(iso);
    days.push({
      day: d,
      status: iso > todayIso ? undefined : status,
      isToday: iso === todayIso,
    });
  }
  while (days.length % 7 !== 0) days.push({ day: null });

  const monthLabel = new Date(year, month - 1, 1).toLocaleDateString(
    language === "ar" ? "ar-EG" : "en-US",
    { month: "long", year: "numeric" },
  );

  const expected = total - excused;
  return {
    monthLabel,
    days,
    onTime,
    late,
    absent,
    excused,
    attended,
    total,
    attendanceRate: expected > 0 ? Math.round(((attended - excused) / expected) * 100) : 100,
    // Average lateness across the LATE sessions only (not all attended).
    avgLateMin: late > 0 ? Math.round(lateSecondsSum / 60 / late) : 0,
    connectedHours: Math.round(connectedSum / 3600),
    recentSessions,
  };
}

/** The [from, to] ISO dates of a month relative to now. */
export function monthRange(offsetMonths: number): { from: string; to: string; year: number; month: number } {
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth() + offsetMonths, 1);
  const last = new Date(now.getFullYear(), now.getMonth() + offsetMonths + 1, 0);
  const iso = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return { from: iso(first), to: iso(last), year: first.getFullYear(), month: first.getMonth() + 1 };
}

/** The [from, to] ISO dates of the Saturday-first week. */
export function weekDatesRange(offsetWeeks: number): { from: string; to: string } {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const back = (today.getDay() + 1) % 7;
  const saturday = new Date(today);
  saturday.setDate(today.getDate() - back + offsetWeeks * 7);
  const friday = new Date(saturday);
  friday.setDate(saturday.getDate() + 6);
  const iso = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return { from: iso(saturday), to: iso(friday) };
}
