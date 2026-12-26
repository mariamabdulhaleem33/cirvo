import { useMemo } from "react";
import AttendanceCalendar from "@/components/dashboard/attendance/AttendanceCalendar";
import AttendanceHeader from "@/components/dashboard/attendance/AttendanceHeader";
import AttendanceRecentSessions from "@/components/dashboard/attendance/AttendanceRecentSessions";
import AttendanceStatsGrid from "@/components/dashboard/attendance/AttendanceStatsGrid";
import type { AttendanceKpiItem } from "@/types/dashboard/attendance";
import { useSettings } from "@/context/SettingsContext";
import { useAttendanceQuery } from "@/hooks/queries/useOrgQueries";
import { useCurrentUserQuery } from "@/hooks/queries/useCurrentUser";
import { buildMonthAttendance, monthRange } from "@/lib/attendanceMapping";
import { TablePageSkeleton } from "@/components/dashboard/skeletons";

export default function MentorAttendancePage() {
  const { t, language } = useSettings();
  const meQuery = useCurrentUserQuery();

  const range = useMemo(() => monthRange(0), []);
  const attendanceQuery = useAttendanceQuery({ from: range.from, to: range.to });

  // This page is "My attendance": keep only the mentor's OWN rows — the
  // attendance list for mentors also includes their students.
  const ownMembershipId = meQuery.data?.activeMembership?.id;
  const data = useMemo(
    () =>
      buildMonthAttendance(
        (attendanceQuery.data?.data ?? []).filter(
          (s) => ownMembershipId && s.membership?.id === ownMembershipId,
        ),
        range.year,
        range.month,
        language,
      ),
    [attendanceQuery.data, ownMembershipId, range, language],
  );

  // Punctuality = share of attended sessions joined on time (not the
  // attendance rate); em dash when there is nothing to measure yet.
  const punctuality = useMemo(() => {
    const decided = data.onTime + data.late;
    return decided > 0 ? Math.round((data.onTime / decided) * 100) : null;
  }, [data.onTime, data.late]);

  const kpiItems = useMemo<AttendanceKpiItem[]>(
    () => [
      {
        id: "punctuality-rate",
        label: t("Punctuality rate", "نسبة الالتزام بالمواعيد"),
        value: punctuality === null ? "—" : `${punctuality}%`,
        featured: true,
      },
      {
        id: "sessions-attended",
        label: t("Sessions attended", "الجلسات التي حضرتها"),
        value: `${data.attended} / ${data.total}`,
      },
      {
        id: "avg-lateness",
        label: t("Avg. lateness", "متوسط التأخير"),
        value:
          data.avgLateMin > 0
            ? language === "ar"
              ? `${data.avgLateMin} د`
              : `${data.avgLateMin} min`
            : "0",
      },
      {
        id: "connected-hours",
        label: t("Connected hours", "ساعات الاتصال"),
        value: language === "ar" ? `${data.connectedHours} س` : `${data.connectedHours}h`,
      },
    ],
    [data, punctuality, t, language],
  );

  if (attendanceQuery.isLoading || meQuery.isLoading) {
    return <TablePageSkeleton />;
  }

  return (
    <section className="space-y-6 min-w-0">
      <AttendanceHeader
        title={t("My attendance", "حضوري")}
        subtitle={t("Your attendance and punctuality across hosted sessions.", "حضورك والتزامك بالمواعيد عبر الجلسات التي استضفتها.")}
      />

      <AttendanceStatsGrid items={kpiItems} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        <AttendanceCalendar monthLabel={data.monthLabel} days={data.days} />
        <AttendanceRecentSessions sessions={data.recentSessions} />
      </div>
    </section>
  );
}
