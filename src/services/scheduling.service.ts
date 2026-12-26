import { req, reqCsrf, apiClient } from "@/services/http";
import type {
  ApiData,
  ApiMessage,
  ApiSchedule,
  ApiScheduledSession,
} from "@/types/api";

/** Schedules, schedule exceptions and the resolved scheduled sessions. */

export interface SchedulesQuery {
  membership_id?: string;
  team_id?: string;
  search?: string;
  page?: number;
}

export interface CreateSchedulePayload {
  kind: "weekly" | "one_off";
  /** One of membership_id / team_id — who the schedule belongs to. */
  membership_id?: string;
  team_id?: string;
  name: string;
  /** Weekly only — API weekdays: 1 = Monday … 7 = Sunday. */
  days?: number[];
  starts_on: string; // YYYY-MM-DD
  ends_on?: string | null; // empty = no end
  start_time: string; // HH:mm (24 h, local)
  end_time: string;
  timezone?: string | null; // empty = organization timezone
  grace_minutes?: number; // 0–240
  min_attendance_minutes?: number | null; // 1–1440
  break_minutes?: number; // 0–480
}

export interface UpdateSchedulePayload {
  name?: string;
  days?: number[];
  starts_on?: string;
  ends_on?: string | null;
  start_time?: string;
  end_time?: string;
  timezone?: string | null;
  grace_minutes?: number;
  min_attendance_minutes?: number | null;
  break_minutes?: number;
  breaks?: { start: string; end: string }[];
  room_id?: string | null;
  reason?: string | null;
}

export interface ScheduleException {
  id: string;
  /** holiday | leave | absence */
  kind: string;
  /** null for org-wide holidays. */
  membership?: { id: string; name?: string; user?: { name?: string } } | null;
  starts_on: string;
  ends_on: string;
  reason?: string | null;
  [key: string]: unknown;
}

export interface SessionsQuery {
  from?: string;
  to?: string;
  membership_id?: string;
  team_id?: string;
  state?: string;
  page?: number;
}

export const schedulesService = {
  list(orgId: string, params?: SchedulesQuery) {
    return req(() =>
      apiClient.get<ApiData<ApiSchedule[]>>(`/api/v1/orgs/${orgId}/schedules`, { params }),
    );
  },
  create(orgId: string, payload: CreateSchedulePayload) {
    return reqCsrf(() =>
      apiClient.post<ApiData<ApiSchedule>>(`/api/v1/orgs/${orgId}/schedules`, payload),
    );
  },
  get(orgId: string, scheduleId: string) {
    return req(() =>
      apiClient.get<ApiData<ApiSchedule>>(`/api/v1/orgs/${orgId}/schedules/${scheduleId}`),
    );
  },
  update(orgId: string, scheduleId: string, payload: UpdateSchedulePayload) {
    return reqCsrf(() =>
      apiClient.put<ApiData<ApiSchedule>>(`/api/v1/orgs/${orgId}/schedules/${scheduleId}`, payload),
    );
  },
  remove(orgId: string, scheduleId: string) {
    return reqCsrf(() =>
      apiClient.delete<ApiMessage>(`/api/v1/orgs/${orgId}/schedules/${scheduleId}`),
    );
  },
};

export const scheduleExceptionsService = {
  list(orgId: string, params?: { from?: string; to?: string; membership_id?: string }) {
    return req(() =>
      apiClient.get<ApiData<ScheduleException[]>>(`/api/v1/orgs/${orgId}/schedule-exceptions`, { params }),
    );
  },
  create(
    orgId: string,
    payload: {
      /** holiday = org-wide; leave/absence = one member. */
      kind: "holiday" | "leave" | "absence";
      membership_id?: string | null;
      starts_on: string;
      ends_on: string;
      reason?: string | null;
    },
  ) {
    return reqCsrf(() =>
      apiClient.post<ApiData<ScheduleException>>(`/api/v1/orgs/${orgId}/schedule-exceptions`, payload),
    );
  },
  remove(orgId: string, exceptionId: string) {
    return reqCsrf(() =>
      apiClient.delete<ApiMessage>(`/api/v1/orgs/${orgId}/schedule-exceptions/${exceptionId}`),
    );
  },
};

export const scheduledSessionsService = {
  list(orgId: string, params?: SessionsQuery) {
    return req(() =>
      apiClient.get<ApiData<ApiScheduledSession[]>>(`/api/v1/orgs/${orgId}/scheduled-sessions`, { params }),
    );
  },
  get(orgId: string, sessionId: string) {
    return req(() =>
      apiClient.get<ApiData<ApiScheduledSession>>(`/api/v1/orgs/${orgId}/scheduled-sessions/${sessionId}`),
    );
  },
};
