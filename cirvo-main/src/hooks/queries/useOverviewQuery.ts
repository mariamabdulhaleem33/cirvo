import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getSavedOrgId } from "@/lib/auth";
import { useCurrentUserQuery } from "@/hooks/queries/useCurrentUser"; 
import {
  overviewService,
  type OverviewQueryParams,
  type UpdateCorrectionPayload,
} from "@/services/overview.service";
import type { ApiErrorShape } from "@/services/apiClient";

export const OVERVIEW_QUERY_KEYS = {
  all: ["overview"] as const,
  teams: (orgId: string | number) => ["overview", "teams", orgId] as const,
  dashboard: (orgId: string | number, params?: OverviewQueryParams) =>
    ["overview", "dashboard", orgId, params] as const,
  attendance: (orgId: string | number, params?: OverviewQueryParams) =>
    ["overview", "attendance", orgId, params] as const,
  members: (orgId: string | number, teamId?: string | number) =>
    ["overview", "members", orgId, teamId] as const,
  corrections: (orgId: string | number, status?: string) =>
    ["overview", "corrections", orgId, status] as const,
  presence: (orgId: string | number) => ["overview", "presence", orgId] as const,
};

export function useActiveOrgId() {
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
  });
}

export function useOverviewDashboardQuery(params?: OverviewQueryParams) {
  const orgId = useActiveOrgId();
  return useQuery({
    queryKey: orgId
      ? OVERVIEW_QUERY_KEYS.dashboard(orgId, params)
      : ["overview", "dashboard", "none", params],
    queryFn: () => overviewService.getDashboard(orgId!, params),
    enabled: Boolean(orgId),
    staleTime: 60 * 1000,
  });
}

export function useOverviewAttendanceQuery(params?: OverviewQueryParams) {
  const orgId = useActiveOrgId();
  return useQuery({
    queryKey: orgId
      ? OVERVIEW_QUERY_KEYS.attendance(orgId, params)
      : ["overview", "attendance", "none", params],
    queryFn: () => overviewService.getAttendance(orgId!, params),
    enabled: Boolean(orgId),
    staleTime: 60 * 1000,
  });
}

export function useOverviewMembersQuery(teamId?: string | number) {
  const orgId = useActiveOrgId();
  return useQuery({
    queryKey: orgId
      ? OVERVIEW_QUERY_KEYS.members(orgId, teamId)
      : ["overview", "members", "none", teamId],
    queryFn: () =>
      overviewService.getMembers(
        orgId!,
        teamId && teamId !== "all" ? { team_id: teamId } : undefined
      ),
    enabled: Boolean(orgId),
    staleTime: 2 * 60 * 1000,
  });
}

export function useCorrectionRequestsQuery(
  status: "pending" | "approved" | "rejected" = "pending"
) {
  const orgId = useActiveOrgId();
  return useQuery({
    queryKey: orgId
      ? OVERVIEW_QUERY_KEYS.corrections(orgId, status)
      : ["overview", "corrections", "none", status],
    queryFn: () => overviewService.getCorrectionRequests(orgId!, { status }),
    enabled: Boolean(orgId),
    staleTime: 30 * 1000,
  });
}

export function useOfficePresenceQuery() {
  const orgId = useActiveOrgId();
  return useQuery({
    queryKey: orgId
      ? OVERVIEW_QUERY_KEYS.presence(orgId)
      : ["overview", "presence", "none"],
    queryFn: () => overviewService.getPresence(orgId!),
    enabled: Boolean(orgId),
    refetchInterval: 30 * 1000,
  });
}

export function useUpdateCorrectionRequestMutation() {
  const orgId = useActiveOrgId();
  const queryClient = useQueryClient();

  return useMutation<
    unknown,
    ApiErrorShape,
    { requestId: string | number; payload: UpdateCorrectionPayload }
  >({
    mutationFn: ({ requestId, payload }) =>
      overviewService.updateCorrectionRequest(orgId!, requestId, payload),
    onSuccess: () => {
      if (!orgId) return;
      queryClient.invalidateQueries({
        queryKey: ["overview", "corrections", orgId],
      });
      queryClient.invalidateQueries({
        queryKey: ["overview", "dashboard", orgId],
      });
    },
  });
}