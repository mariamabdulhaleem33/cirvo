import { req, reqCsrf, apiClient } from "@/services/http";
import type {
  ApiAttendanceSession,
  ApiCorrectionRequest,
  ApiData,
  ApiMessage,
} from "@/types/api";

/** Attendance tracking, corrections, reports and audit log. */

export interface AttendanceQuery {
  membership_id?: string;
  team_id?: string;
  from?: string;
  to?: string;
  date?: string;
  page?: number;
}

export const attendanceService = {
  list(orgId: string, params?: AttendanceQuery) {
    return req(() =>
      apiClient.get<ApiData<ApiAttendanceSession[]>>(`/api/v1/orgs/${orgId}/attendance`, { params }),
    );
  },
  dashboard(orgId: string, params?: AttendanceQuery) {
    return req(() =>
      apiClient.get<ApiData<unknown>>(`/api/v1/orgs/${orgId}/attendance/dashboard`, { params }),
    );
  },
  summary(orgId: string, period?: string) {
    return req(() =>
      apiClient.get<ApiData<unknown>>(`/api/v1/orgs/${orgId}/attendance/summary`, {
        params: period ? { period } : undefined,
      }),
    );
  },
  /** File download (CSV/Excel) — handled by the caller as a blob. */
  exportUrl(orgId: string) {
    return `${apiClient.defaults.baseURL}/api/v1/orgs/${orgId}/attendance/export`;
  },
  getSession(orgId: string, sessionId: string) {
    return req(() =>
      apiClient.get<ApiData<ApiAttendanceSession>>(`/api/v1/orgs/${orgId}/attendance/${sessionId}`),
    );
  },
  correct(orgId: string, sessionId: string, payload: { status: string; reason?: string }) {
    return reqCsrf(() =>
      apiClient.post<ApiData<ApiAttendanceSession>>(
        `/api/v1/orgs/${orgId}/attendance/${sessionId}/corrections`,
        payload,
      ),
    );
  },
  clearHistory(orgId: string) {
    return reqCsrf(() =>
      apiClient.delete<ApiMessage>(`/api/v1/orgs/${orgId}/attendance/history`),
    );
  },
};

export const correctionRequestsService = {
  list(orgId: string, params?: { status?: string; attendance_session_id?: string }) {
    return req(() =>
      apiClient.get<ApiData<ApiCorrectionRequest[]>>(`/api/v1/orgs/${orgId}/correction-requests`, { params }),
    );
  },
  create(orgId: string, payload: { attendance_session_id: string; reason: string }) {
    return reqCsrf(() =>
      apiClient.post<ApiData<ApiCorrectionRequest>>(`/api/v1/orgs/${orgId}/correction-requests`, payload),
    );
  },
  dismiss(orgId: string, requestId: string, reason?: string) {
    return reqCsrf(() =>
      apiClient.post<ApiMessage>(`/api/v1/orgs/${orgId}/correction-requests/${requestId}/dismiss`, { reason }),
    );
  },
};
