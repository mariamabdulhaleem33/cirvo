import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getSavedOrgId } from "@/lib/auth";
import { useCurrentUserQuery } from "@/hooks/queries/useCurrentUser";
import { toLocalIsoDate } from "@/lib/overviewDate";
import { membersService, orgsService, teamsService } from "@/services/directory.service";
import type { MembersQuery } from "@/services/directory.service";
import { workspacesService, presenceService } from "@/services/workspaces.service";
import { schedulesService, scheduleExceptionsService, scheduledSessionsService } from "@/services/scheduling.service";
import type { SchedulesQuery, SessionsQuery } from "@/services/scheduling.service";
import { conversationsService, notificationsService } from "@/services/messaging.service";
import { recordingsService } from "@/services/officeExtras.service";
import type { RecordingsQuery } from "@/services/officeExtras.service";
import { accessLinksService, guestsService, auditLogService } from "@/services/officeExtras.service";
import type { AuditQuery } from "@/services/officeExtras.service";
import { attendanceService, correctionRequestsService } from "@/services/attendance.service";
import type { AttendanceQuery } from "@/services/attendance.service";
import { billingService, integrationsService } from "@/services/billing.service";

function useOrgId(): string | null {
  const { data: currentUser } = useCurrentUserQuery();

  return currentUser?.activeMembership?.organization?.id ?? getSavedOrgId();
}

const PENDING_ATTENDANCE_REFRESH_MS = 15_000;
const CURRENT_DAY_ATTENDANCE_REFRESH_MS = 30_000;

function attendanceRangeIncludesToday(params?: AttendanceQuery): boolean {
  const today = toLocalIsoDate();
  const from = params?.from ?? params?.date;
  const to = params?.to ?? params?.date ?? from;
  return (!from || from <= today) && (!to || to >= today);
}

export function useOrgQuery() {
  const orgId = useOrgId();
  return useQuery({
    queryKey: ["org", orgId],
    queryFn: () => orgsService.get(orgId!),
    enabled: !!orgId,
  });
}

export function useMembersQuery(params?: MembersQuery, enabled = true) {
  const orgId = useOrgId();
  return useQuery({
    queryKey: ["members", orgId, params],
    queryFn: () => membersService.list(orgId!, params),

    enabled: !!orgId && enabled,
  });
}

export function useTeamsQuery(enabled = true) {
  const orgId = useOrgId();
  return useQuery({
    queryKey: ["teams", orgId],
    queryFn: () => teamsService.list(orgId!),
    enabled: !!orgId && enabled,
  });
}

export function useUpdateTeamMutation() {
  const orgId = useOrgId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      teamId,
      payload,
    }: {
      teamId: string;
      payload: { name?: string; member_ids?: string[] };
    }) => teamsService.update(orgId!, teamId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teams", orgId] });
      queryClient.invalidateQueries({ queryKey: ["members", orgId] });
    },
  });
}

export function useDeleteTeamMutation() {
  const orgId = useOrgId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (teamId: string) => teamsService.remove(orgId!, teamId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teams", orgId] });
      queryClient.invalidateQueries({ queryKey: ["members", orgId] });
    },
  });
}

export function useCreateTeamMutation() {
  const orgId = useOrgId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { name: string; member_ids?: string[] }) =>
      teamsService.create(orgId!, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teams", orgId] });
      queryClient.invalidateQueries({ queryKey: ["members", orgId] });
    },
  });
}

export function useWorkspacesQuery() {
  const orgId = useOrgId();
  return useQuery({
    queryKey: ["workspaces", orgId],
    queryFn: () => workspacesService.list(orgId!),
    enabled: !!orgId,
  });
}

export function useWorkspaceQuery(workspaceId: string | null | undefined) {
  const orgId = useOrgId();
  return useQuery({
    queryKey: ["workspace", orgId, workspaceId],
    queryFn: () => workspacesService.get(orgId!, workspaceId!),
    enabled: !!orgId && !!workspaceId,
  });
}

export function usePresenceQuery(enabled = true) {
  const orgId = useOrgId();
  return useQuery({
    queryKey: ["presence", orgId],
    queryFn: () => presenceService.list(orgId!),
    enabled: !!orgId && enabled,
    refetchInterval: 15000,
  });
}

export function useSchedulesQuery(params?: SchedulesQuery, enabled = true) {
  const orgId = useOrgId();
  return useQuery({
    queryKey: ["schedules", orgId, params],
    queryFn: () => schedulesService.list(orgId!, params),
    enabled: !!orgId && enabled,
  });
}

export function useScheduleExceptionsQuery(params?: { from?: string; to?: string; membership_id?: string }) {
  const orgId = useOrgId();
  return useQuery({
    queryKey: ["schedule-exceptions", orgId, params],
    queryFn: () => scheduleExceptionsService.list(orgId!, params),
    enabled: !!orgId,
  });
}

export function useScheduledSessionsQuery(params?: SessionsQuery, enabled = true) {
  const orgId = useOrgId();
  return useQuery({
    queryKey: ["scheduled-sessions", orgId, params],
    queryFn: () => scheduledSessionsService.list(orgId!, params),
    enabled: !!orgId && enabled,
  });
}

export function useConversationsQuery() {
  const orgId = useOrgId();
  return useQuery({
    queryKey: ["conversations", orgId],
    queryFn: () => conversationsService.list(orgId!),
    enabled: !!orgId,
    refetchInterval: 10000,
  });
}

export function useConversationMessagesQuery(conversationId: string | null | undefined) {
  const orgId = useOrgId();
  return useQuery({
    queryKey: ["conversation-messages", orgId, conversationId],
    queryFn: () => conversationsService.messages(orgId!, conversationId!),
    enabled: !!orgId && !!conversationId,
    refetchInterval: 5000,
  });
}

export function useNotificationsQuery() {
  const orgId = useOrgId();
  return useQuery({
    queryKey: ["notifications", orgId],
    queryFn: () => notificationsService.list(orgId!),
    enabled: !!orgId,
    refetchInterval: 30000,
  });
}

export function useUnreadMessagesCountQuery() {
  const orgId = useOrgId();
  return useQuery({
    queryKey: ["conversations", orgId],
    queryFn: () => conversationsService.list(orgId!),
    enabled: !!orgId,
    refetchInterval: 10000,
    select: (res) =>
      (res.data ?? []).reduce((sum, c) => sum + (c.unread_count ?? 0), 0),
  });
}

export function useAttendanceReviewCountQuery(enabled: boolean) {
  const orgId = useOrgId();
  return useQuery({
    queryKey: ["attendance-review-count", orgId],
    queryFn: () => correctionRequestsService.list(orgId!, { status: "pending" }),
    enabled: enabled && !!orgId,
    refetchInterval: 30000,
    select: (res) => res.meta?.total ?? res.data.length,
  });
}

const RECORDING_WORK = ["pending", "uploading", "retrying", "processing"];

export function useRecordingsQuery(params?: RecordingsQuery) {
  const orgId = useOrgId();
  return useQuery({
    queryKey: ["recordings", orgId, params],
    queryFn: () => recordingsService.list(orgId!, params),
    enabled: !!orgId,

    refetchInterval: ({ state }) =>
      state.data?.data.some(
        (item) =>
          item.status === "recording" ||
          RECORDING_WORK.includes(item.upload_status ?? "") ||
          RECORDING_WORK.includes(item.transcript_status ?? ""),
      )
        ? 5000
        : false,
  });
}

export function useDriveQuery(enabled: boolean) {
  const orgId = useOrgId();
  return useQuery({
    queryKey: ["drive", orgId],
    queryFn: async () => (await integrationsService.getDrive(orgId!)).data,
    enabled: enabled && !!orgId,
  });
}

export function useAccessLinksQuery(type?: string) {
  const orgId = useOrgId();
  return useQuery({
    queryKey: ["access-links", orgId, type],
    queryFn: () => accessLinksService.list(orgId!, type),
    enabled: !!orgId,
  });
}

export function useGuestsQuery(enabled = true) {
  const orgId = useOrgId();
  return useQuery({
    queryKey: ["guests", orgId],
    queryFn: () => guestsService.list(orgId!),
    enabled: !!orgId && enabled,
    refetchInterval: 8000,
  });
}

export function useAttendanceQuery(params?: AttendanceQuery) {
  const orgId = useOrgId();
  return useQuery({
    queryKey: ["attendance", orgId, params],
    queryFn: () => attendanceService.list(orgId!, params),
    enabled: !!orgId,

    refetchInterval: (query) => {
      const rows = query.state.data?.data ?? [];
      if (rows.some((row) => row.status === "pending_review")) {
        return PENDING_ATTENDANCE_REFRESH_MS;
      }
      if (
        attendanceRangeIncludesToday(params) &&
        rows.some((row) => row.status === "upcoming")
      ) {
        return CURRENT_DAY_ATTENDANCE_REFRESH_MS;
      }
      return false;
    },
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
}

export function useAttendanceDashboardQuery(params?: AttendanceQuery, live = false) {
  const orgId = useOrgId();
  return useQuery({
    queryKey: ["attendance-dashboard", orgId, params],
    queryFn: () => attendanceService.dashboard(orgId!, params),
    enabled: !!orgId,

    refetchInterval:
      live && attendanceRangeIncludesToday(params)
        ? CURRENT_DAY_ATTENDANCE_REFRESH_MS
        : false,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
}

export function useAttendanceSummaryQuery(params: { period?: string; from: string; to: string }) {
  const orgId = useOrgId();
  return useQuery({
    queryKey: ["attendance-summary", orgId, params],
    queryFn: () => attendanceService.summary(orgId!, params),
    enabled: !!orgId,
  });
}

export function useCorrectionRequestsQuery(params?: { status?: string; attendance_session_id?: string }) {
  const orgId = useOrgId();
  return useQuery({
    queryKey: ["correction-requests", orgId, params],
    queryFn: () => correctionRequestsService.list(orgId!, params),
    enabled: !!orgId,
  });
}

export function useAuditLogQuery(params?: AuditQuery) {
  const orgId = useOrgId();
  return useQuery({
    queryKey: ["audit-logs", orgId, params],
    queryFn: () => auditLogService.list(orgId!, params),
    enabled: !!orgId,
  });
}

export function useBillingQuery() {
  const orgId = useOrgId();
  return useQuery({
    queryKey: ["billing", orgId],
    queryFn: () => billingService.get(orgId!),
    enabled: !!orgId,
  });
}

export function useInvoicesQuery() {
  const orgId = useOrgId();
  return useQuery({
    queryKey: ["invoices", orgId],
    queryFn: () => billingService.invoices(orgId!),
    enabled: !!orgId,
  });
}
