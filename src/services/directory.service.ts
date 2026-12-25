import { req, reqCsrf, apiClient } from "@/services/http";
import type {
  ApiData,
  ApiMembership,
  ApiMessage,
  ApiTeam,
} from "@/types/api";

/** Organization profile + members + teams (collection: "Organization, members and teams"). */

export interface OrgProfile {
  id: string;
  name: string;
  timezone?: string;
  settings?: {
    recording_retention_days?: number;
    attendance_retention_days?: number;
    min_attendance_percent?: number;
    idle_tracking?: boolean;
    breaks_allowed?: boolean;
    mentor_lateness_alerts?: boolean;
    recording_consent_notice?: boolean;
    two_factor_required?: boolean;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface MembersQuery {
  role?: string;
  status?: string;
  search?: string;
  team_id?: string;
  page?: number;
}

export interface CreateMemberPayload {
  name: string;
  phone: string;
  role: "admin" | "mentor" | "student";
}

export interface UpdateMemberPayload {
  role?: "admin" | "mentor" | "student";
  status?: "active" | "suspended" | string;
  reason?: string;
}

export const orgsService = {
  get(orgId: string) {
    return req(() => apiClient.get<ApiData<OrgProfile>>(`/api/v1/orgs/${orgId}`));
  },
  update(orgId: string, payload: { name?: string; timezone?: string; settings?: OrgProfile["settings"] }) {
    return reqCsrf(() => apiClient.patch<ApiData<OrgProfile>>(`/api/v1/orgs/${orgId}`, payload));
  },
  mentorship(orgId: string) {
    return req(() => apiClient.get<ApiData<unknown>>(`/api/v1/orgs/${orgId}/mentorship`));
  },
};

export const membersService = {
  list(orgId: string, params?: MembersQuery) {
    return req(() =>
      apiClient.get<ApiData<ApiMembership[]>>(`/api/v1/orgs/${orgId}/members`, { params }),
    );
  },
  create(orgId: string, payload: CreateMemberPayload) {
    return reqCsrf(() =>
      apiClient.post<ApiData<ApiMembership>>(`/api/v1/orgs/${orgId}/members`, payload),
    );
  },
  get(orgId: string, membershipId: string) {
    return req(() =>
      apiClient.get<ApiData<ApiMembership>>(`/api/v1/orgs/${orgId}/members/${membershipId}`),
    );
  },
  update(orgId: string, membershipId: string, payload: UpdateMemberPayload) {
    return reqCsrf(() =>
      apiClient.put<ApiData<ApiMembership>>(`/api/v1/orgs/${orgId}/members/${membershipId}`, payload),
    );
  },
  revokeSessions(orgId: string, membershipId: string, reason?: string) {
    return reqCsrf(() =>
      apiClient.post<ApiMessage>(`/api/v1/orgs/${orgId}/members/${membershipId}/revoke-sessions`, { reason }),
    );
  },
};

export const teamsService = {
  list(orgId: string) {
    return req(() => apiClient.get<ApiData<ApiTeam[]>>(`/api/v1/orgs/${orgId}/teams`));
  },
  create(orgId: string, payload: { name: string; member_ids?: string[] }) {
    return reqCsrf(() => apiClient.post<ApiData<ApiTeam>>(`/api/v1/orgs/${orgId}/teams`, payload));
  },
  get(orgId: string, teamId: string) {
    return req(() => apiClient.get<ApiData<ApiTeam>>(`/api/v1/orgs/${orgId}/teams/${teamId}`));
  },
  update(orgId: string, teamId: string, payload: { name?: string; member_ids?: string[] }) {
    return reqCsrf(() =>
      apiClient.put<ApiData<ApiTeam>>(`/api/v1/orgs/${orgId}/teams/${teamId}`, payload),
    );
  },
  remove(orgId: string, teamId: string) {
    return reqCsrf(() => apiClient.delete<ApiMessage>(`/api/v1/orgs/${orgId}/teams/${teamId}`));
  },
};

export const supportAccessService = {
  list(orgId: string) {
    return req(() => apiClient.get<ApiData<unknown[]>>(`/api/v1/orgs/${orgId}/support-access`));
  },
  approve(orgId: string, grantId: string) {
    return reqCsrf(() =>
      apiClient.post<ApiMessage>(`/api/v1/orgs/${orgId}/support-access/${grantId}/approve`),
    );
  },
  deny(orgId: string, grantId: string) {
    return reqCsrf(() =>
      apiClient.post<ApiMessage>(`/api/v1/orgs/${orgId}/support-access/${grantId}/deny`),
    );
  },
  revoke(orgId: string, grantId: string) {
    return reqCsrf(() =>
      apiClient.post<ApiMessage>(`/api/v1/orgs/${orgId}/support-access/${grantId}/revoke`),
    );
  },
};
