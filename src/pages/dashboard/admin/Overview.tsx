import { useMemo, useState } from "react";
import AttendanceByDateCard from "@/components/dashboard/admin/overview/AttendanceByDateCard";
import LiveInOfficeCard from "@/components/dashboard/admin/overview/LiveInOfficeCard";
import NeedsReviewCard from "@/components/dashboard/admin/overview/NeedsReviewCard";
import OverviewHeaderBar from "@/components/dashboard/admin/overview/OverviewHeaderBar";
import OverviewKpiGrid from "@/components/dashboard/admin/overview/OverviewKpiGrid";
import PunctualityChartCard from "@/components/dashboard/admin/overview/PunctualityChartCard";
import TeamsComparedCard from "@/components/dashboard/admin/overview/TeamsComparedCard";
import {
  adaptAttendanceRows,
  adaptCorrectionRequests,
  adaptDashboard,
  adaptPresenceMembers,
  adaptTeams,
  normalizeAdminTeam,
  type DatePreset,
  type TeamFilter,
} from "@/types/dashboard/admin/adminOverview";
import {
  ATTENDANCE_CONTACTS,
  KPI_BY_TEAM,
  LIVE_OFFICE_MEMBERS,
  NEEDS_REVIEW_ITEMS,
  PUNCTUALITY_14_DAYS,
  TEAMS_COMPARED,
} from "@/constants/dashboard/admin/overviewData";
import {
  useCorrectionRequestsQuery,
  useOfficePresenceQuery,
  useOverviewAttendanceQuery,
  useOverviewDashboardQuery,
  useOverviewMembersQuery,
  useOverviewTeamsQuery,
} from "@/hooks/queries/useOverviewQuery";
import { getOffsetIsoDate, toLocalIsoDate } from "@/lib/overviewDate";
import { ChartsPageSkeleton } from "@/components/dashboard/skeletons";

export default function Overview() {
  const [selectedTeam, setSelectedTeam] = useState<TeamFilter>("all");
  const [datePreset, setDatePreset] = useState<DatePreset>("today");
  const [customDate, setCustomDate] = useState("");

  const resolvedDate = useMemo(() => {
    if (datePreset === "yesterday") return getOffsetIsoDate(-1);
    if (datePreset === "custom" && customDate) return customDate;
    return toLocalIsoDate();
  }, [datePreset, customDate]);

  const teamParam = selectedTeam === "all" ? undefined : selectedTeam;
  const normalizedSelectedTeam =
    selectedTeam === "all" ? null : normalizeAdminTeam(selectedTeam);

  const teamsQuery = useOverviewTeamsQuery();
  const membersQuery = useOverviewMembersQuery(teamParam);
  const dashboardQuery = useOverviewDashboardQuery({
    team_id: teamParam,
    date: resolvedDate,
  });
  const attendanceQuery = useOverviewAttendanceQuery({
    team_id: teamParam,
    date: resolvedDate,
  });
  const correctionsQuery = useCorrectionRequestsQuery("pending");
  const presenceQuery = useOfficePresenceQuery();

  const teams = useMemo(() => adaptTeams(teamsQuery.data), [teamsQuery.data]);

  const membersCount = useMemo(() => {
    const raw = membersQuery.data as
      | { data?: unknown[] }
      | unknown[]
      | undefined;
    if (Array.isArray(raw)) return raw.length;
    if (raw && Array.isArray(raw.data)) return raw.data.length;
    return 0;
  }, [membersQuery.data]);

  const fallbackKpi =
    KPI_BY_TEAM[selectedTeam as keyof typeof KPI_BY_TEAM] ?? KPI_BY_TEAM.all;

  const adaptedDashboard = useMemo(() => {
    if (!dashboardQuery.data) return null;
    return adaptDashboard(
      dashboardQuery.data,
      membersCount || fallbackKpi.expectedTotal,
    );
  }, [dashboardQuery.data, membersCount, fallbackKpi.expectedTotal]);

  const kpi = useMemo(() => {
    if (!adaptedDashboard) return fallbackKpi;
    return {
      ...fallbackKpi,
      expectedTotal: adaptedDashboard.expectedTotal,
      onTimeCount: adaptedDashboard.onTimeCount,
      lateCount: adaptedDashboard.lateCount,
      absentCount: adaptedDashboard.absentCount,
      onTimeRatePct: adaptedDashboard.onTimeRatePct,
      onTimeDeltaPct:
        adaptedDashboard.onTimeDeltaPct ?? fallbackKpi.onTimeDeltaPct,
      lateDelta: adaptedDashboard.lateDelta ?? fallbackKpi.lateDelta,
    };
  }, [adaptedDashboard, fallbackKpi]);

  const filteredAttendance = useMemo(() => {
    if (attendanceQuery.data) {
      const adapted = adaptAttendanceRows(
        attendanceQuery.data,
        membersQuery.data,
        selectedTeam,
      );
      return normalizedSelectedTeam
        ? adapted.filter((r) => r.team === normalizedSelectedTeam)
        : adapted;
    }

    return ATTENDANCE_CONTACTS.filter((row) => {
      const teamMatch =
        !normalizedSelectedTeam || row.team === normalizedSelectedTeam;
      if (datePreset === "custom") return teamMatch;
      return teamMatch;
    });
  }, [
    attendanceQuery.data,
    membersQuery.data,
    selectedTeam,
    normalizedSelectedTeam,
    datePreset,
  ]);

  const filteredReviews = useMemo(() => {
    if (correctionsQuery.data) {
      const adapted = adaptCorrectionRequests(
        correctionsQuery.data,
        selectedTeam,
      );
      return normalizedSelectedTeam
        ? adapted.filter((item) => item.team === normalizedSelectedTeam)
        : adapted;
    }

    if (!normalizedSelectedTeam) return NEEDS_REVIEW_ITEMS;
    return NEEDS_REVIEW_ITEMS.filter(
      (item) => item.team === normalizedSelectedTeam,
    );
  }, [correctionsQuery.data, selectedTeam, normalizedSelectedTeam]);

  const filteredLiveMembers = useMemo(() => {
    if (presenceQuery.data) {
      const adapted = adaptPresenceMembers(presenceQuery.data, selectedTeam);
      return normalizedSelectedTeam
        ? adapted.filter((m) => m.team === normalizedSelectedTeam)
        : adapted;
    }

    if (!normalizedSelectedTeam) return LIVE_OFFICE_MEMBERS;
    return LIVE_OFFICE_MEMBERS.filter(
      (m) => m.team === normalizedSelectedTeam,
    );
  }, [presenceQuery.data, selectedTeam, normalizedSelectedTeam]);

  const punctualityData = adaptedDashboard?.punctualitySeries.length
    ? adaptedDashboard.punctualitySeries
    : PUNCTUALITY_14_DAYS;

  const teamsComparedData = adaptedDashboard?.teamsCompared.length
    ? adaptedDashboard.teamsCompared
    : TEAMS_COMPARED;

  if (dashboardQuery.isLoading || teamsQuery.isLoading) {
    return <ChartsPageSkeleton />;
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <OverviewHeaderBar
        selectedTeam={selectedTeam}
        onSelectTeam={setSelectedTeam}
        expectedMembers={kpi.expectedTotal}
        teams={teams}
        isLoading={dashboardQuery.isLoading || teamsQuery.isLoading}
      />

      <OverviewKpiGrid kpi={kpi} />

      <AttendanceByDateCard
        datePreset={datePreset}
        onChangeDatePreset={setDatePreset}
        customDate={customDate}
        onChangeCustomDate={setCustomDate}
        rows={filteredAttendance}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
        <div className="lg:col-span-7 h-full min-w-0">
          <PunctualityChartCard data={punctualityData} />
        </div>
        <div className="lg:col-span-5 h-full min-w-0">
          <NeedsReviewCard items={filteredReviews} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
        <div className="lg:col-span-7 h-full min-w-0">
          <LiveInOfficeCard members={filteredLiveMembers} />
        </div>
        <div className="lg:col-span-5 h-full min-w-0">
          <TeamsComparedCard teams={teamsComparedData} />
        </div>
      </div>
    </div>
  );
}