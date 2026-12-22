import AttendanceCalendar from "@/components/dashboard/attendance/AttendanceCalendar";
import AttendanceHeader from "@/components/dashboard/attendance/AttendanceHeader";
import AttendanceRecentSessions from "@/components/dashboard/attendance/AttendanceRecentSessions";
import AttendanceStatsGrid from "@/components/dashboard/attendance/AttendanceStatsGrid";
import {
  MENTOR_ATTENDANCE_CALENDAR_DAYS,
  MENTOR_ATTENDANCE_KPIS,
  MENTOR_ATTENDANCE_META,
  MENTOR_RECENT_SESSIONS,
} from "@/constants/dashboard/mentor/attendanceMentorData";

export default function MentorAttendancePage() {
  return (
    <section className="space-y-6 min-w-0">
      <AttendanceHeader
        title={MENTOR_ATTENDANCE_META.title}
        subtitle={MENTOR_ATTENDANCE_META.subtitle}
      />

      <AttendanceStatsGrid items={MENTOR_ATTENDANCE_KPIS} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        <AttendanceCalendar
          monthLabel={MENTOR_ATTENDANCE_META.monthLabel}
          days={MENTOR_ATTENDANCE_CALENDAR_DAYS}
        />
        <AttendanceRecentSessions sessions={MENTOR_RECENT_SESSIONS} />
      </div>
    </section>
  );
}