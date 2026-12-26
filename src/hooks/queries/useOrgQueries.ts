import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getSavedOrgId } from "@/lib/auth";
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
import { billingService, plansService } from "@/services/billing.service";

/**
 * React Query hooks for every org-scoped domain.
 * The active org id comes from sessionStorage (set at login).
 */

function useOrgId(): string | null {
  return getSavedOrgId();
}

/* ---------- org, members, teams ---------- */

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
    // The members directory is admin-only on the backend — callers can
    // disable it for other roles instead of hitting a 403.
    enabled: !!orgId && enabled,
  });
}

export function useTeamsQuery() {
  const orgId = useOrgId();
  return useQuery({
    queryKey: ["teams", orgId],
    queryFn: () => teamsService.list(orgId!),
    enabled: !!orgId,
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

/* ---------- workspaces + presence ---------- */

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

/* ---------- schedules + sessions ---------- */

export function useSchedulesQuery(params?: SchedulesQuery) {
  const orgId = useOrgId();
  return useQuery({
    queryKey: ["schedules", orgId, params],
    queryFn: () => schedulesService.list(orgId!, params),
    enabled: !!orgId,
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

/* ---------- conversations + notifications ---------- */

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

/** Total unread messages across all conversations (sidebar badge). */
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

/** Today's attendance records awaiting review (sidebar badge, admin/mentor). */
export function useAttendanceReviewCountQuery(enabled: boolean) {
  const orgId = useOrgId();
  const today = toLocalIsoDate();
  return useQuery({
    queryKey: ["attendance-review-count", orgId, today],
    queryFn: () => attendanceService.list(orgId!, { from: today, to: today }),
    enabled: enabled && !!orgId,
    refetchInterval: 30000,
    select: (res) =>
      (res.data ?? []).filter((r) => r.status === "pending_review").length,
  });
}

/* ---------- recordings ---------- */

export function useRecordingsQuery(params?: RecordingsQuery) {
  const orgId = useOrgId();
  return useQuery({
    queryKey: ["recordings", orgId, params],
    queryFn: () => recordingsService.list(orgId!, params),
    enabled: !!orgId,
  });
}

/* ---------- access links + guests ---------- */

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

/* ---------- attendance + corrections + audit ---------- */

export function useAttendanceQuery(params?: AttendanceQuery) {
  const orgId = useOrgId();
  return useQuery({
    queryKey: ["attendance", orgId, params],
    queryFn: () => attendanceService.list(orgId!, params),
    enabled: !!orgId,
  });
}

/** Authoritative outcome totals for a date range (expected, on time, late, …). */
export function useAttendanceDashboardQuery(params?: AttendanceQuery) {
  const orgId = useOrgId();
  return useQuery({
    queryKey: ["attendance-dashboard", orgId, params],
    queryFn: () => attendanceService.dashboard(orgId!, params),
    enabled: !!orgId,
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

/* ---------- plans + billing ---------- */

export function usePlansQuery(locale: "en" | "ar" = "en") {
  return useQuery({
    queryKey: ["plans", locale],
    queryFn: () => plansService.list(locale),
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

/** Invalidate every org-scoped query after a mutation. */
export function useInvalidateOrgData() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries();
}

export { useMutation };
