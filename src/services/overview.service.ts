import { req, reqCsrf, apiClient } from "@/services/http";
import type {
  ApiAttendanceSession,
  ApiCorrectionRequest,
  ApiData,
  ApiMembership,
  ApiPaginated,
  ApiPresence,
  ApiTeam,
} from "@/types/api";

export interface OverviewQueryParams {
  team_id?: string | number;
  from: string;
  to: string;
}

export type CorrectionRequestStatus = "pending" | "applied" | "dismissed";

export interface DismissCorrectionPayload {
  reason?: string | null;
}

export interface CorrectReviewedAttendancePayload {
  status: "on_time" | "late" | "absent" | "partial" | "excused";
  reason: string;
  counted_late_minutes?: number | null;
}

export const overviewService = {
  getTeams(orgId: string | number) {
    return req(() =>
      apiClient.get<ApiPaginated<ApiTeam>>(`/api/v1/orgs/${orgId}/teams`),
    );
  },

  getDashboard(orgId: string | number, params: OverviewQueryParams) {
    return req(() =>
      apiClient.get<ApiData<Record<string, unknown>>>(
        `/api/v1/orgs/${orgId}/attendance/dashboard`,
        { params },
      ),
    );
  },

  getAttendance(orgId: string | number, params: OverviewQueryParams) {
    return req(() =>
      apiClient.get<ApiPaginated<ApiAttendanceSession>>(
        `/api/v1/orgs/${orgId}/attendance`,
        { params },
      ),
    );
  },

  getMembers(
    orgId: string | number,
    params?: { team_id?: string | number; status?: "active" | "invited" | "suspended" | "deactivated" },
  ) {
    return req(() =>
      apiClient.get<ApiPaginated<ApiMembership>>(`/api/v1/orgs/${orgId}/members`, {
        params,
      }),
    );
  },

  getCorrectionRequests(
    orgId: string | number,
    params?: { status?: CorrectionRequestStatus; attendance_session_id?: string },
  ) {
    return req(() =>
      apiClient.get<ApiPaginated<ApiCorrectionRequest>>(
        `/api/v1/orgs/${orgId}/correction-requests`,
        { params },
      ),
    );
  },

  getPresence(orgId: string | number) {
    return req(() =>
      apiClient.get<ApiData<ApiPresence[]>>(`/api/v1/orgs/${orgId}/presence`),
    );
  },

  correctReviewedAttendance(
    orgId: string | number,
    attendanceSessionId: string,
    payload: CorrectReviewedAttendancePayload,
  ) {
    return reqCsrf(() =>
      apiClient.post<ApiData<ApiAttendanceSession>>(
        `/api/v1/orgs/${orgId}/attendance/${attendanceSessionId}/corrections`,
        payload,
      ),
    );
  },

  dismissCorrectionRequest(
    orgId: string | number,
    requestId: string | number,
    payload: DismissCorrectionPayload,
  ) {
    return reqCsrf(() =>
      apiClient.post<ApiData<ApiCorrectionRequest>>(
        `/api/v1/orgs/${orgId}/correction-requests/${requestId}/dismiss`,
        payload,
      ),
    );
  },
};
