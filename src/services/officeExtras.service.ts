import { req, reqCsrf, apiClient } from "@/services/http";
import type {
  ApiAccessLink,
  ApiAuditLog,
  ApiData,
  ApiGuest,
  ApiMessage,
  ApiRecording,
} from "@/types/api";

/** Access links, guests, recordings, reports and audit log. */

export const accessLinksService = {
  list(orgId: string, type?: string) {
    return req(() =>
      apiClient.get<ApiData<ApiAccessLink[]>>(`/api/v1/orgs/${orgId}/access-links`, {
        params: type ? { type } : undefined,
      }),
    );
  },
  /**
   * Create an access link. The one-time URL/token comes back in `meta`
   * (`meta.url` / `meta.token`) — it is never returned by the list endpoint.
   */
  create(orgId: string, body: Record<string, unknown>) {
    return reqCsrf(() =>
      apiClient.post<ApiData<ApiAccessLink> & { meta?: { token?: string; url?: string } }>(
        `/api/v1/orgs/${orgId}/access-links`,
        body,
      ),
    );
  },
  remove(orgId: string, linkId: string) {
    return reqCsrf(() =>
      apiClient.delete<ApiMessage>(`/api/v1/orgs/${orgId}/access-links/${linkId}`),
    );
  },
};

export const guestsService = {
  list(orgId: string) {
    return req(() => apiClient.get<ApiData<ApiGuest[]>>(`/api/v1/orgs/${orgId}/guests`));
  },
  admit(orgId: string, guestId: string) {
    return reqCsrf(() =>
      apiClient.post<ApiMessage>(`/api/v1/orgs/${orgId}/guests/${guestId}/admit`),
    );
  },
  deny(orgId: string, guestId: string) {
    return reqCsrf(() =>
      apiClient.post<ApiMessage>(`/api/v1/orgs/${orgId}/guests/${guestId}/deny`),
    );
  },
};

/** Guest-side endpoints (no org membership — joined through an access link). */
export const guestService = {
  getLink(token: string) {
    return req(() => apiClient.get<ApiData<unknown>>(`/api/v1/links/${token}`));
  },
  requestCode(token: string) {
    return reqCsrf(() => apiClient.post<ApiMessage>(`/api/v1/links/${token}/code`));
  },
  acceptLink(token: string, payload?: { code?: string; name?: string }) {
    return reqCsrf(() =>
      apiClient.post<ApiData<unknown>>(`/api/v1/links/${token}/accept`, payload ?? {}),
    );
  },
  me() {
    return req(() => apiClient.get<ApiData<ApiGuest>>(`/api/v1/guest`));
  },
  leave() {
    return reqCsrf(() => apiClient.post<ApiMessage>(`/api/v1/guest/leave`));
  },
  worldToken(workspaceId: string) {
    return reqCsrf(() =>
      apiClient.post<ApiData<{ token: string }>>(`/api/v1/guest/world-token`, {
        workspace_id: workspaceId,
      }),
    );
  },
  mediaToken(workspaceId: string) {
    return reqCsrf(() =>
      apiClient.post<ApiData<{ token: string }>>(`/api/v1/guest/media-token`, {
        workspace_id: workspaceId,
      }),
    );
  },
  setHand(workspaceId: string, roomId: string, raised: boolean) {
    return reqCsrf(() =>
      apiClient.put<ApiMessage>(`/api/v1/guest/meeting/hand`, {
        workspace_id: workspaceId,
        room_id: roomId,
        raised,
      }),
    );
  },
  roomMessages(roomId: string, params?: { after?: string; before?: string }) {
    return req(() =>
      apiClient.get<ApiData<unknown[]>>(`/api/v1/guest/rooms/${roomId}/messages`, { params }),
    );
  },
  sendRoomMessage(roomId: string, body: string) {
    return reqCsrf(() =>
      apiClient.post<ApiData<unknown>>(`/api/v1/guest/rooms/${roomId}/messages`, { body }),
    );
  },
};

export interface RecordingsQuery {
  workspace_id?: string;
  room_id?: string;
  status?: string;
  upload_status?: string;
  from?: string;
  to?: string;
  search?: string;
  page?: number;
}

export const recordingsService = {
  list(orgId: string, params?: RecordingsQuery) {
    return req(() =>
      apiClient.get<ApiData<ApiRecording[]>>(`/api/v1/orgs/${orgId}/recordings`, { params }),
    );
  },
  get(orgId: string, recordingId: string) {
    return req(() =>
      apiClient.get<ApiData<ApiRecording>>(`/api/v1/orgs/${orgId}/recordings/${recordingId}`),
    );
  },
  remove(orgId: string, recordingId: string) {
    return reqCsrf(() =>
      apiClient.delete<ApiMessage>(`/api/v1/orgs/${orgId}/recordings/${recordingId}`),
    );
  },
  stop(orgId: string, recordingId: string) {
    return reqCsrf(() =>
      apiClient.post<ApiData<ApiRecording>>(`/api/v1/orgs/${orgId}/recordings/${recordingId}/stop`),
    );
  },
  retry(orgId: string, recordingId: string) {
    return reqCsrf(() =>
      apiClient.post<ApiData<ApiRecording>>(`/api/v1/orgs/${orgId}/recordings/${recordingId}/retry`),
    );
  },
};

export const reportsService = {
  getSettings(orgId: string) {
    return req(() => apiClient.get<ApiData<unknown>>(`/api/v1/orgs/${orgId}/report-settings`));
  },
  updateSettings(orgId: string, payload: { send_time?: string; weekly_day?: number }) {
    return reqCsrf(() =>
      apiClient.put<ApiData<unknown>>(`/api/v1/orgs/${orgId}/report-settings`, payload),
    );
  },
  listRecipients(orgId: string) {
    return req(() => apiClient.get<ApiData<unknown[]>>(`/api/v1/orgs/${orgId}/report-recipients`));
  },
  addRecipient(orgId: string, payload: { email?: string; membership_id?: string; [key: string]: unknown }) {
    return reqCsrf(() =>
      apiClient.post<ApiData<unknown>>(`/api/v1/orgs/${orgId}/report-recipients`, payload),
    );
  },
  updateRecipient(orgId: string, recipientId: string, payload: Record<string, unknown>) {
    return reqCsrf(() =>
      apiClient.put<ApiData<unknown>>(`/api/v1/orgs/${orgId}/report-recipients/${recipientId}`, payload),
    );
  },
  removeRecipient(orgId: string, recipientId: string) {
    return reqCsrf(() =>
      apiClient.delete<ApiMessage>(`/api/v1/orgs/${orgId}/report-recipients/${recipientId}`),
    );
  },
  deliveries(orgId: string, params?: { kind?: string; status?: string }) {
    return req(() =>
      apiClient.get<ApiData<unknown[]>>(`/api/v1/orgs/${orgId}/report-deliveries`, { params }),
    );
  },
};

export interface AuditQuery {
  action?: string;
  target_type?: string;
  target_id?: string;
  actor_user_id?: string;
  from?: string;
  to?: string;
  page?: number;
}

export const auditLogService = {
  list(orgId: string, params?: AuditQuery) {
    return req(() =>
      apiClient.get<ApiData<ApiAuditLog[]>>(`/api/v1/orgs/${orgId}/audit-logs`, { params }),
    );
  },
};
