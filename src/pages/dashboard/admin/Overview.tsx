import { useMemo, useState } from "react";
import { AlertCircle, RotateCw } from "lucide-react";
import { toast } from "sonner";
import AttendanceByDateCard from "@/components/dashboard/admin/overview/AttendanceByDateCard";
import LiveInOfficeCard from "@/components/dashboard/admin/overview/LiveInOfficeCard";
import NeedsReviewCard from "@/components/dashboard/admin/overview/NeedsReviewCard";
import OverviewHeaderBar from "@/components/dashboard/admin/overview/OverviewHeaderBar";
import OverviewKpiGrid from "@/components/dashboard/admin/overview/OverviewKpiGrid";
import PunctualityChartCard from "@/components/dashboard/admin/overview/PunctualityChartCard";
import ReviewRequestModal from "@/components/dashboard/admin/overview/ReviewRequestModal";
import TeamsComparedCard from "@/components/dashboard/admin/overview/TeamsComparedCard";
import { ChartsPageSkeleton } from "@/components/dashboard/skeletons";
import { EMPTY_KPI } from "@/constants/dashboard/admin/overviewData";
import { useSettings } from "@/context/useSettings";
import {
  useCorrectReviewedAttendanceMutation,
  useCorrectionRequestsQuery,
  useDismissCorrectionRequestMutation,
  useOfficePresenceQuery,
  useOverviewAttendanceQuery,
  useOverviewDashboardQuery,
  useOverviewMembersQuery,
  useOverviewTeamsQuery,
} from "@/hooks/queries/useOverviewQuery";
import { apiErrorMessage } from "@/lib/apiError";
import {
  getOffsetIsoDate,
  shiftIsoDate,
  startOfWeekIsoDate,
  toLocalIsoDate,
} from "@/lib/overviewDate";
import type { CorrectReviewedAttendancePayload } from "@/services/overview.service";
import {
  adaptAttendanceRows,
  adaptCorrectionRequests,
  adaptDashboard,
  adaptPresenceMembers,
  adaptTeams,
  countExpectedMembers,
  countOverviewMembers,
  matchesOverviewTeam,
  type DatePreset,
  type ReviewItem,
  type TeamFilter,
  type TeamKpiSnapshot,
} from "@/types/dashboard/admin/adminOverview";

export default function Overview() {
  const { t } = useSettings();
  const [selectedTeam, setSelectedTeam] = useState<TeamFilter>("all");
  const [datePreset, setDatePreset] = useState<DatePreset>("today");
  const [customDate, setCustomDate] = useState("");
  const [selectedReview, setSelectedReview] = useState<ReviewItem | null>(null);

  const resolvedDate = useMemo(() => {
    if (datePreset === "yesterday") return getOffsetIsoDate(-1);
    if (datePreset === "custom" && customDate) return customDate;
    return toLocalIsoDate();
  }, [datePreset, customDate]);

  const teamParam = selectedTeam === "all" ? undefined : selectedTeam;
  const dayParams = useMemo(
    () => ({ from: resolvedDate, to: resolvedDate, team_id: teamParam }),
    [resolvedDate, teamParam],
  );
  const trendFrom = shiftIsoDate(resolvedDate, -13);
  const trendParams = useMemo(
    () => ({ from: trendFrom, to: resolvedDate, team_id: teamParam }),
    [trendFrom, resolvedDate, teamParam],
  );
  const weekFrom = startOfWeekIsoDate(resolvedDate);
  const weekParams = useMemo(
    () => ({ from: weekFrom, to: resolvedDate }),
    [weekFrom, resolvedDate],
  );

  const teamsQuery = useOverviewTeamsQuery();

  const membersQuery = useOverviewMembersQuery();
  const dashboardQuery = useOverviewDashboardQuery(dayParams);
  const attendanceQuery = useOverviewAttendanceQuery(dayParams);
  const trendQuery = useOverviewDashboardQuery(trendParams);
  const comparisonQuery = useOverviewDashboardQuery(weekParams);
  const correctionsQuery = useCorrectionRequestsQuery("pending");
  const presenceQuery = useOfficePresenceQuery();

  const correctMutation = useCorrectReviewedAttendanceMutation();
  const dismissMutation = useDismissCorrectionRequestMutation();

  const teams = useMemo(() => adaptTeams(teamsQuery.data), [teamsQuery.data]);
  const selectedTeamName = teams.find((team) => team.id === selectedTeam)?.name ?? null;
  const membersCount = useMemo(
    () => countOverviewMembers(membersQuery.data, selectedTeam),
    [membersQuery.data, selectedTeam],
  );

  const adaptedDashboard = useMemo(
    () => (dashboardQuery.data ? adaptDashboard(dashboardQuery.data) : null),
    [dashboardQuery.data],
  );
  const adaptedTrend = useMemo(
    () => (trendQuery.data ? adaptDashboard(trendQuery.data) : null),
    [trendQuery.data],
  );
  const adaptedComparison = useMemo(
    () => (comparisonQuery.data ? adaptDashboard(comparisonQuery.data) : null),
    [comparisonQuery.data],
  );

  const filteredAttendance = useMemo(() => {
    if (!attendanceQuery.data) return [];
    return adaptAttendanceRows(attendanceQuery.data, membersQuery.data).filter((row) =>
      matchesOverviewTeam(row, selectedTeam, selectedTeamName),
    );
  }, [attendanceQuery.data, membersQuery.data, selectedTeam, selectedTeamName]);

  const filteredReviews = useMemo(() => {
    if (!correctionsQuery.data) return [];
    return adaptCorrectionRequests(correctionsQuery.data, membersQuery.data).filter((item) =>
      matchesOverviewTeam(item, selectedTeam, selectedTeamName),
    );
  }, [correctionsQuery.data, membersQuery.data, selectedTeam, selectedTeamName]);

  const filteredLiveMembers = useMemo(() => {
    if (!presenceQuery.data) return [];
    return adaptPresenceMembers(presenceQuery.data, membersQuery.data).filter((member) =>
      matchesOverviewTeam(member, selectedTeam, selectedTeamName),
    );
  }, [presenceQuery.data, membersQuery.data, selectedTeam, selectedTeamName]);

  const kpi = useMemo<TeamKpiSnapshot>(() => {
    const expectedFromAttendance = countExpectedMembers(attendanceQuery.data);
    const expectedTotal =
      adaptedDashboard?.expectedTotal ?? expectedFromAttendance ?? membersCount;
    const presentNow = presenceQuery.data
      ? filteredLiveMembers.length
      : (adaptedDashboard?.presentNow ?? 0);

    if (!adaptedDashboard) {
      return {
        ...EMPTY_KPI,
        expectedTotal,
        presentNow,
        pendingReview: filteredReviews.length,
      };
    }

    return {
      expectedTotal,
      presentNow,
      onTime: adaptedDashboard.onTimeCount,
      onTimeCount: adaptedDashboard.onTimeCount,
      late: adaptedDashboard.lateCount,
      lateCount: adaptedDashboard.lateCount,
      absent: adaptedDashboard.absentCount,
      absentCount: adaptedDashboard.absentCount,
      excused: adaptedDashboard.excusedCount,

      pendingVerification: adaptedDashboard.pendingReview,
      pendingReview: filteredReviews.length,
      onTimeRatePct: adaptedDashboard.onTimeRatePct,
      onTimeDeltaPct: adaptedDashboard.onTimeDeltaPct,
      lateDelta: adaptedDashboard.lateDelta,
      connectedSeconds: adaptedDashboard.connectedSeconds,
    };
  }, [
    adaptedDashboard,
    attendanceQuery.data,
    membersCount,
    presenceQuery.data,
    filteredLiveMembers.length,
    filteredReviews.length,
  ]);

  const primaryError = dashboardQuery.error ?? teamsQuery.error ?? membersQuery.error;
  const primaryErrorMessage = primaryError
    ? apiErrorMessage(primaryError, t("Couldn't load part of the overview.", "تعذّر تحميل جزء من نظرة عامة."))
    : null;

  const refreshAll = () => {
    void Promise.all([
      teamsQuery.refetch(),
      membersQuery.refetch(),
      dashboardQuery.refetch(),
      attendanceQuery.refetch(),
      trendQuery.refetch(),
      comparisonQuery.refetch(),
      correctionsQuery.refetch(),
      presenceQuery.refetch(),
    ]);
  };
  const isRefreshing = [
    teamsQuery,
    membersQuery,
    dashboardQuery,
    attendanceQuery,
    trendQuery,
    comparisonQuery,
    correctionsQuery,
    presenceQuery,
  ].some((query) => query.isRefetching);

  const handleCorrect = (
    item: ReviewItem,
    status: CorrectReviewedAttendancePayload["status"],
    reason: string,
  ) => {
    if (!item.attendanceId) return;
    correctMutation.mutate(
      { attendanceSessionId: item.attendanceId, payload: { status, reason } },
      {
        onSuccess: () => {
          setSelectedReview(null);
          toast.success(t("Attendance corrected and request resolved", "اتصحّح الحضور واتقفل طلب المراجعة"));
        },
        onError: (error) =>
          toast.error(apiErrorMessage(error, t("Couldn't save the correction.", "تعذّر حفظ التصحيح."))),
      },
    );
  };

  const handleDismiss = (item: ReviewItem, reason: string | null) => {
    dismissMutation.mutate(
      { requestId: item.id, reason },
      {
        onSuccess: () => {
          setSelectedReview(null);
          toast.success(t("Review request dismissed", "اتقفل طلب المراجعة"));
        },
        onError: (error) =>
          toast.error(apiErrorMessage(error, t("Couldn't dismiss the request.", "تعذّر إغلاق الطلب."))),
      },
    );
  };

  if (dashboardQuery.isLoading || teamsQuery.isLoading) {
    return <ChartsPageSkeleton />;
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <OverviewHeaderBar
        selectedTeam={selectedTeam}
        onSelectTeam={(team) => {
          setSelectedTeam(team);
          setSelectedReview(null);
        }}
        expectedMembers={kpi.expectedTotal}
        selectedDate={resolvedDate}
        teams={teams}
        isLoading={dashboardQuery.isLoading || teamsQuery.isLoading}
        isRefreshing={isRefreshing}
        onRefresh={refreshAll}
      />

      {primaryErrorMessage && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#fecaca] dark:border-red-500/20 bg-[#fef2f2] dark:bg-red-500/10 px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-[#991b1b] dark:text-red-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{primaryErrorMessage}</span>
          </div>
          <button
            type="button"
            onClick={refreshAll}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#991b1b] dark:text-red-300 hover:underline cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" />
            {t("Retry", "إعادة المحاولة")}
          </button>
        </div>
      )}

      <OverviewKpiGrid kpi={kpi} reviewsLoading={correctionsQuery.isLoading} />

      <AttendanceByDateCard
        datePreset={datePreset}
        onChangeDatePreset={setDatePreset}
        customDate={customDate}
        selectedDate={resolvedDate}
        onChangeCustomDate={setCustomDate}
        rows={filteredAttendance}
        isLoading={attendanceQuery.isLoading}
        errorMessage={
          attendanceQuery.error
            ? apiErrorMessage(attendanceQuery.error, t("Couldn't load attendance.", "تعذّر تحميل الحضور."))
            : null
        }
        onRetry={() => void attendanceQuery.refetch()}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
        <div className="lg:col-span-7 h-full min-w-0">
          <PunctualityChartCard
            data={adaptedTrend?.punctualitySeries ?? []}
            rangeLabel={`${trendFrom} → ${resolvedDate}`}
            isLoading={trendQuery.isLoading}
            errorMessage={
              trendQuery.error
                ? apiErrorMessage(trendQuery.error, t("Couldn't load punctuality.", "تعذّر تحميل الالتزام بالمواعيد."))
                : null
            }
            onRetry={() => void trendQuery.refetch()}
          />
        </div>
        <div className="lg:col-span-5 h-full min-w-0">
          <NeedsReviewCard
            items={filteredReviews}
            isLoading={correctionsQuery.isLoading}
            errorMessage={
              correctionsQuery.error
                ? apiErrorMessage(correctionsQuery.error, t("Couldn't load review requests.", "تعذّر تحميل طلبات المراجعة."))
                : null
            }
            onRetry={() => void correctionsQuery.refetch()}
            onReview={setSelectedReview}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
        <div className="lg:col-span-7 h-full min-w-0">
          <LiveInOfficeCard
            members={filteredLiveMembers}
            isLoading={presenceQuery.isLoading}
            errorMessage={
              presenceQuery.error
                ? apiErrorMessage(presenceQuery.error, t("Couldn't load live presence.", "تعذّر تحميل المتواجدين الآن."))
                : null
            }
            onRetry={() => void presenceQuery.refetch()}
          />
        </div>
        <div className="lg:col-span-5 h-full min-w-0">
          <TeamsComparedCard
            teams={adaptedComparison?.teamsCompared ?? []}
            rangeLabel={`${weekFrom} → ${resolvedDate}`}
            isLoading={comparisonQuery.isLoading}
            errorMessage={
              comparisonQuery.error
                ? apiErrorMessage(comparisonQuery.error, t("Couldn't load team comparisons.", "تعذّر تحميل مقارنة الفرق."))
                : null
            }
            onRetry={() => void comparisonQuery.refetch()}
          />
        </div>
      </div>

      {selectedReview && (
        <ReviewRequestModal
          key={selectedReview.id}
          item={selectedReview}
          onClose={() => setSelectedReview(null)}
          onCorrect={handleCorrect}
          onDismiss={handleDismiss}
          isCorrecting={correctMutation.isPending}
          isDismissing={dismissMutation.isPending}
        />
      )}
    </div>
  );
}
