import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getSavedOrgId } from "@/lib/auth";
import { useCurrentUserQuery } from "@/hooks/queries/useCurrentUser";
import { dateRangeIncludesToday } from "@/lib/overviewDate";
import {
  overviewService,
  type CorrectReviewedAttendancePayload,
  type CorrectionRequestStatus,
  type OverviewQueryParams,
} from "@/services/overview.service";
import type { ApiErrorShape } from "@/services/apiClient";

const LIVE_REFRESH_MS = 30_000;
const PENDING_REFRESH_MS = 15_000;
const OVERVIEW_QUERY_KEYS = {
  all: ["overview"] as const,
  teams: (orgId: string | number) => ["overview", "teams", orgId] as const,
  dashboard: (orgId: string | number, params: OverviewQueryParams) =>
    ["overview", "dashboard", orgId, params] as const,
  attendance: (orgId: string | number, params: OverviewQueryParams) =>
    ["overview", "attendance", orgId, params] as const,
  members: (orgId: string | number, teamId?: string | number) =>
    ["overview", "members", orgId, teamId] as const,
  corrections: (orgId: string | number, status: CorrectionRequestStatus) =>
    ["overview", "corrections", orgId, status] as const,
  presence: (orgId: string | number) => ["overview", "presence", orgId] as const,
};

function useActiveOrgId() {
  const { data: currentUser } = useCurrentUserQuery();
  const membershipOrgId = currentUser?.activeMembership?.organization?.id;
  return membershipOrgId ?? getSavedOrgId() ?? null;
}

export function useOverviewTeamsQuery() {
  const orgId = useActiveOrgId();
  return useQuery({
    queryKey: orgId ? OVERVIEW_QUERY_KEYS.teams(orgId) : ["overview", "teams", "none"],
    queryFn: () => overviewService.getTeams(orgId!),
    enabled: Boolean(orgId),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
}

export function useOverviewDashboardQuery(params: OverviewQueryParams) {
  const orgId = useActiveOrgId();
  return useQuery({
    queryKey: orgId
      ? OVERVIEW_QUERY_KEYS.dashboard(orgId, params)
      : ["overview", "dashboard", "none", params],
    queryFn: () => overviewService.getDashboard(orgId!, params),
    enabled: Boolean(orgId),
    staleTime: 15 * 1000,
    refetchInterval: dateRangeIncludesToday(params) ? LIVE_REFRESH_MS : false,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
}

export function useOverviewAttendanceQuery(params: OverviewQueryParams) {
  const orgId = useActiveOrgId();
  return useQuery({
    queryKey: orgId
      ? OVERVIEW_QUERY_KEYS.attendance(orgId, params)
      : ["overview", "attendance", "none", params],
    queryFn: () => overviewService.getAttendance(orgId!, params),
    enabled: Boolean(orgId),
    staleTime: 15 * 1000,
    refetchInterval: (query) => {
      if (!dateRangeIncludesToday(params)) return false;
      const rows = query.state.data?.data ?? [];
      if (rows.some((row) => row.status === "pending_review")) return PENDING_REFRESH_MS;
      if (rows.some((row) => row.status === "upcoming")) return LIVE_REFRESH_MS;
      return false;
    },
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
}

export function useOverviewMembersQuery(teamId?: string | number) {
  const orgId = useActiveOrgId();
  return useQuery({
    queryKey: orgId
      ? OVERVIEW_QUERY_KEYS.members(orgId, teamId)
      : ["overview", "members", "none", teamId],
    queryFn: () =>
      overviewService.getMembers(orgId!, {
        status: "active",
        ...(teamId && teamId !== "all" ? { team_id: teamId } : {}),
      }),
    enabled: Boolean(orgId),
    staleTime: 60 * 1000,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
}

export function useCorrectionRequestsQuery(status: CorrectionRequestStatus = "pending") {
  const orgId = useActiveOrgId();
  return useQuery({
    queryKey: orgId
      ? OVERVIEW_QUERY_KEYS.corrections(orgId, status)
      : ["overview", "corrections", "none", status],
    queryFn: () => overviewService.getCorrectionRequests(orgId!, { status }),
    enabled: Boolean(orgId),
    staleTime: 15 * 1000,
    refetchInterval: status === "pending" ? LIVE_REFRESH_MS : false,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
}

export function useOfficePresenceQuery() {
  const orgId = useActiveOrgId();
  return useQuery({
    queryKey: orgId ? OVERVIEW_QUERY_KEYS.presence(orgId) : ["overview", "presence", "none"],
    queryFn: () => overviewService.getPresence(orgId!),
    enabled: Boolean(orgId),
    refetchInterval: LIVE_REFRESH_MS,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
}

function useReviewDataInvalidation() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: OVERVIEW_QUERY_KEYS.all });
    queryClient.invalidateQueries({ queryKey: ["attendance"] });
    queryClient.invalidateQueries({ queryKey: ["attendance-dashboard"] });
    queryClient.invalidateQueries({ queryKey: ["correction-requests"] });
    queryClient.invalidateQueries({ queryKey: ["attendance-review-count"] });
  };
}

export function useDismissCorrectionRequestMutation() {
  const orgId = useActiveOrgId();
  const invalidateReviewData = useReviewDataInvalidation();

  return useMutation<
    unknown,
    ApiErrorShape,
    { requestId: string | number; reason?: string | null }
  >({
    mutationFn: ({ requestId, reason }) =>
      overviewService.dismissCorrectionRequest(orgId!, requestId, { reason }),
    onSuccess: invalidateReviewData,
  });
}

export function useCorrectReviewedAttendanceMutation() {
  const orgId = useActiveOrgId();
  const invalidateReviewData = useReviewDataInvalidation();

  return useMutation<
    unknown,
    ApiErrorShape,
    { attendanceSessionId: string; payload: CorrectReviewedAttendancePayload }
  >({
    mutationFn: ({ attendanceSessionId, payload }) =>
      overviewService.correctReviewedAttendance(orgId!, attendanceSessionId, payload),
    onSuccess: invalidateReviewData,
  });
}
