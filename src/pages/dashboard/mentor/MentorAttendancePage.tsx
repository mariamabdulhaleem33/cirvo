import AttendanceCalendar from "@/components/dashboard/attendance/AttendanceCalendar";
import AttendanceHeader from "@/components/dashboard/attendance/AttendanceHeader";
import AttendanceRecentSessions from "@/components/dashboard/attendance/AttendanceRecentSessions";
import AttendanceStatsGrid from "@/components/dashboard/attendance/AttendanceStatsGrid";
import {
  MENTOR_ATTENDANCE_CALENDAR_DAYS,
  MENTOR_ATTENDANCE_KPIS,
  MENTOR_RECENT_SESSIONS,
} from "@/constants/dashboard/mentor/attendanceMentorData";
import { useSettings } from "@/context/SettingsContext";

export default function MentorAttendancePage() {
  const { t } = useSettings();
  const kpiLabels: Record<string, [string, string]> = {
    "punctuality-rate": ["Punctuality rate", "نسبة الالتزام بالمواعيد"],
    "sessions-attended": ["Sessions attended", "الجلسات التي حضرتها"],
    "avg-lateness": ["Avg. lateness", "متوسط التأخير"],
    "connected-hours": ["Connected hours", "ساعات الاتصال"],
  };
  const kpiItems = MENTOR_ATTENDANCE_KPIS.map((k) => ({
    ...k,
    label: t(...(kpiLabels[k.id] ?? [k.label, k.label])),
  }));

  return (
    <section className="space-y-6 min-w-0">
      <AttendanceHeader
        title={t("My attendance", "حضوري")}
        subtitle={t("Your attendance and punctuality across hosted sessions.", "حضورك والتزامك بالمواعيد عبر الجلسات التي استضفتها.")}
      />

      <AttendanceStatsGrid items={kpiItems} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        <AttendanceCalendar
          monthLabel={t("December 2026", "ديسمبر ٢٠٢٦")}
          days={MENTOR_ATTENDANCE_CALENDAR_DAYS}
        />
        <AttendanceRecentSessions sessions={MENTOR_RECENT_SESSIONS} />
      </div>
    </section>
  );
}