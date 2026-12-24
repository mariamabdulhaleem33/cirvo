import { useMemo, useState } from "react";
import AttendanceByDateCard from "@/components/dashboard/admin/overview/AttendanceByDateCard";
import LiveInOfficeCard from "@/components/dashboard/admin/overview/LiveInOfficeCard";
import NeedsReviewCard from "@/components/dashboard/admin/overview/NeedsReviewCard";
import OverviewHeaderBar from "@/components/dashboard/admin/overview/OverviewHeaderBar";
import OverviewKpiGrid from "@/components/dashboard/admin/overview/OverviewKpiGrid";
import PunctualityChartCard from "@/components/dashboard/admin/overview/PunctualityChartCard";
import TeamsComparedCard from "@/components/dashboard/admin/overview/TeamsComparedCard";
import { ChartsPageSkeleton } from "@/components/dashboard/skeletons";
import {
  useCorrectionRequestsQuery,
  useOfficePresenceQuery,
  useOverviewAttendanceQuery,
  useOverviewDashboardQuery,
  useOverviewMembersQuery,
  useOverviewTeamsQuery,
} from "@/hooks/queries/useOverviewQuery";
import { getOffsetIsoDate, toLocalIsoDate } from "@/lib/overviewDate";
import {
  adaptAttendanceRows,
  adaptCorrectionRequests,
  adaptDashboard,
  adaptPresenceMembers,
  adaptTeams,
  normalizeAdminTeam,
  type DatePreset,
  type TeamFilter,
  type TeamKpiSnapshot,
} from "@/types/dashboard/admin/adminOverview";
import { EMPTY_KPI } from "@/constants/dashboard/admin/overviewData";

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
      | { data?: unknown[]; meta?: { total?: number } }
      | unknown[]
      | undefined;
    if (!raw) return 0;
    if (Array.isArray(raw)) return raw.length;
    if (typeof raw.meta?.total === "number") return raw.meta.total;
    return Array.isArray(raw.data) ? raw.data.length : 0;
  }, [membersQuery.data]);

  const adaptedDashboard = useMemo(() => {
    if (!dashboardQuery.data) return null;
    return adaptDashboard(dashboardQuery.data, membersCount);
  }, [dashboardQuery.data, membersCount]);

  const filteredAttendance = useMemo(() => {
    if (!attendanceQuery.data) return [];
    const adapted = adaptAttendanceRows(
      attendanceQuery.data,
      membersQuery.data,
      selectedTeam,
    );
    return normalizedSelectedTeam
      ? adapted.filter((r) => r.team === normalizedSelectedTeam)
      : adapted;
  }, [
    attendanceQuery.data,
    membersQuery.data,
    selectedTeam,
    normalizedSelectedTeam,
  ]);

  const filteredReviews = useMemo(() => {
    if (!correctionsQuery.data) return [];
    const adapted = adaptCorrectionRequests(correctionsQuery.data, selectedTeam);
    return normalizedSelectedTeam
      ? adapted.filter((item) => item.team === normalizedSelectedTeam)
      : adapted;
  }, [correctionsQuery.data, selectedTeam, normalizedSelectedTeam]);

  const filteredLiveMembers = useMemo(() => {
    if (!presenceQuery.data) return [];
    const adapted = adaptPresenceMembers(presenceQuery.data, selectedTeam);
    return normalizedSelectedTeam
      ? adapted.filter((m) => m.team === normalizedSelectedTeam)
      : adapted;
  }, [presenceQuery.data, selectedTeam, normalizedSelectedTeam]);

  const kpi = useMemo<TeamKpiSnapshot>(() => {
    const presentNow =
      adaptedDashboard?.presentNow || filteredLiveMembers.length || 0;
    const pendingReview =
      adaptedDashboard?.pendingReview || filteredReviews.length || 0;

    if (!adaptedDashboard) {
      return {
        ...EMPTY_KPI,
        expectedTotal: membersCount,
        presentNow,
        pendingReview,
      };
    }

    return {
      expectedTotal: adaptedDashboard.expectedTotal || membersCount,
      presentNow,
      onTime: adaptedDashboard.onTimeCount,
      onTimeCount: adaptedDashboard.onTimeCount,
      late: adaptedDashboard.lateCount,
      lateCount: adaptedDashboard.lateCount,
      absent: adaptedDashboard.absentCount,
      absentCount: adaptedDashboard.absentCount,
      pendingReview,
      onTimeRatePct: adaptedDashboard.onTimeRatePct,
      onTimeDeltaPct: adaptedDashboard.onTimeDeltaPct ?? 0,
      lateDelta: adaptedDashboard.lateDelta ?? 0,
    };
  }, [
    adaptedDashboard,
    membersCount,
    filteredLiveMembers.length,
    filteredReviews.length,
  ]);

  const punctualityData = adaptedDashboard?.punctualitySeries ?? [];
  const teamsComparedData = adaptedDashboard?.teamsCompared ?? [];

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