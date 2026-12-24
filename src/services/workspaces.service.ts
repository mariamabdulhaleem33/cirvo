import { req, reqCsrf, apiClient } from "@/services/http";
import type {
  ApiData,
  ApiMessage,
  ApiRoom,
  ApiWorkspace,
  OfficeMapConfig,
} from "@/types/api";

/** Offices (workspaces), their rooms, live-world tokens and meeting controls. */

export interface TokenResponse {
  token: string;
  url?: string;
  [key: string]: unknown;
}

export const workspacesService = {
  list(orgId: string) {
    return req(() => apiClient.get<ApiData<ApiWorkspace[]>>(`/api/v1/orgs/${orgId}/workspaces`));
  },
  create(orgId: string, payload: { name: string; map?: OfficeMapConfig }) {
    return reqCsrf(() =>
      apiClient.post<ApiData<ApiWorkspace>>(`/api/v1/orgs/${orgId}/workspaces`, payload),
    );
  },
  get(orgId: string, workspaceId: string) {
    return req(() =>
      apiClient.get<ApiData<ApiWorkspace>>(`/api/v1/orgs/${orgId}/workspaces/${workspaceId}`),
    );
  },
  update(orgId: string, workspaceId: string, payload: { name?: string; map?: OfficeMapConfig }) {
    return reqCsrf(() =>
      apiClient.put<ApiData<ApiWorkspace>>(`/api/v1/orgs/${orgId}/workspaces/${workspaceId}`, payload),
    );
  },
  remove(orgId: string, workspaceId: string) {
    return reqCsrf(() =>
      apiClient.delete<ApiMessage>(`/api/v1/orgs/${orgId}/workspaces/${workspaceId}`),
    );
  },
};

export const roomsService = {
  create(orgId: string, workspaceId: string, payload: { name: string; [key: string]: unknown }) {
    return reqCsrf(() =>
      apiClient.post<ApiData<ApiRoom>>(`/api/v1/orgs/${orgId}/workspaces/${workspaceId}/rooms`, payload),
    );
  },
  update(orgId: string, workspaceId: string, roomId: string, payload: { name?: string; [key: string]: unknown }) {
    return reqCsrf(() =>
      apiClient.put<ApiData<ApiRoom>>(`/api/v1/orgs/${orgId}/workspaces/${workspaceId}/rooms/${roomId}`, payload),
    );
  },
  remove(orgId: string, workspaceId: string, roomId: string) {
    return reqCsrf(() =>
      apiClient.delete<ApiMessage>(`/api/v1/orgs/${orgId}/workspaces/${workspaceId}/rooms/${roomId}`),
    );
  },
};

/** Live office: world state + LiveKit-style media tokens. */
export const liveOfficeService = {
  worldToken(orgId: string, workspaceId: string) {
    return reqCsrf(() =>
      apiClient.post<ApiData<TokenResponse>>(
        `/api/v1/orgs/${orgId}/workspaces/${workspaceId}/world-token`,
      ),
    );
  },
  mediaToken(orgId: string, workspaceId: string) {
    return reqCsrf(() =>
      apiClient.post<ApiData<TokenResponse>>(
        `/api/v1/orgs/${orgId}/workspaces/${workspaceId}/media-token`,
      ),
    );
  },
  /** Mute a participant (moderator action). */
  muteParticipant(orgId: string, workspaceId: string, roomId: string, muted: boolean) {
    return reqCsrf(() =>
      apiClient.post<ApiMessage>(
        `/api/v1/orgs/${orgId}/workspaces/${workspaceId}/rooms/${roomId}/meeting/mute`,
        { muted },
      ),
    );
  },
  /** Allow/deny screen sharing in the room (moderator action). */
  setScreenShareAllowed(orgId: string, workspaceId: string, roomId: string, allowed: boolean) {
    return reqCsrf(() =>
      apiClient.put<ApiMessage>(
        `/api/v1/orgs/${orgId}/workspaces/${workspaceId}/rooms/${roomId}/meeting/screen-share`,
        { allowed },
      ),
    );
  },
  raiseHand(orgId: string, workspaceId: string, roomId: string, raised: boolean) {
    return reqCsrf(() =>
      apiClient.put<ApiMessage>(
        `/api/v1/orgs/${orgId}/workspaces/${workspaceId}/rooms/${roomId}/meeting/hand`,
        { raised },
      ),
    );
  },
  /** List raised hands (or lower one by identity). */
  hands(orgId: string, workspaceId: string, roomId: string, identity?: string) {
    return reqCsrf(() =>
      apiClient.post<ApiData<unknown>>(
        `/api/v1/orgs/${orgId}/workspaces/${workspaceId}/rooms/${roomId}/meeting/hands`,
        identity ? { identity } : {},
      ),
    );
  },
  /** Start a room recording (consent required). */
  startRecording(orgId: string, workspaceId: string, roomId: string, consent: "yes" | "no" = "yes") {
    return reqCsrf(() =>
      apiClient.post<ApiData<unknown>>(
        `/api/v1/orgs/${orgId}/workspaces/${workspaceId}/rooms/${roomId}/recordings`,
        { consent },
      ),
    );
  },
};

export const presenceService = {
  list(orgId: string) {
    return req(() => apiClient.get<ApiData<unknown[]>>(`/api/v1/orgs/${orgId}/presence`));
  },
  /** Join/leave the office presence channel. `place` = where you are (room name). */
  update(orgId: string, connectionId: string, action: "join" | "leave", place?: string | null) {
    return reqCsrf(() =>
      apiClient.post<ApiMessage>(`/api/v1/orgs/${orgId}/presence`, {
        connection_id: connectionId,
        action,
        ...(place !== undefined ? { place } : {}),
      }),
    );
  },
};
