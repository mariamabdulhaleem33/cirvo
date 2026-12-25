import { apiClient, req, reqCsrf } from "@/services/http";
import type {
  ApiData,
  ApiMessage,
  ApiRoom,
  ApiWorkspace,
  OfficeMapConfig,
} from "@/types/api";

export interface TokenResponse {
  token: string;
  url?: string;
  room?: string;
  expires_at?: string;
  [key: string]: unknown;
}

export const workspacesService = {
  list(orgId: string) {
    return req(() =>
      apiClient.get<ApiData<ApiWorkspace[]>>(`/api/v1/orgs/${orgId}/workspaces`),
    );
  },
  create(orgId: string, payload: { name: string; map?: OfficeMapConfig }) {
    return reqCsrf(() =>
      apiClient.post<ApiData<ApiWorkspace>>(
        `/api/v1/orgs/${orgId}/workspaces`,
        payload,
      ),
    );
  },
  get(orgId: string, workspaceId: string) {
    return req(() =>
      apiClient.get<ApiData<ApiWorkspace>>(
        `/api/v1/orgs/${orgId}/workspaces/${workspaceId}`,
      ),
    );
  },
  update(
    orgId: string,
    workspaceId: string,
    payload: { name?: string; map?: OfficeMapConfig },
  ) {
    return reqCsrf(() =>
      apiClient.put<ApiData<ApiWorkspace>>(
        `/api/v1/orgs/${orgId}/workspaces/${workspaceId}`,
        payload,
      ),
    );
  },
  remove(orgId: string, workspaceId: string) {
    return reqCsrf(() =>
      apiClient.delete<ApiMessage>(
        `/api/v1/orgs/${orgId}/workspaces/${workspaceId}`,
      ),
    );
  },
};

export const roomsService = {
  create(
    orgId: string,
    workspaceId: string,
    payload: { name: string; [key: string]: unknown },
  ) {
    return reqCsrf(() =>
      apiClient.post<ApiData<ApiRoom>>(
        `/api/v1/orgs/${orgId}/workspaces/${workspaceId}/rooms`,
        payload,
      ),
    );
  },
  update(
    orgId: string,
    workspaceId: string,
    roomId: string,
    payload: { name?: string; [key: string]: unknown },
  ) {
    return reqCsrf(() =>
      apiClient.put<ApiData<ApiRoom>>(
        `/api/v1/orgs/${orgId}/workspaces/${workspaceId}/rooms/${roomId}`,
        payload,
      ),
    );
  },
  remove(orgId: string, workspaceId: string, roomId: string) {
    return reqCsrf(() =>
      apiClient.delete<ApiMessage>(
        `/api/v1/orgs/${orgId}/workspaces/${workspaceId}/rooms/${roomId}`,
      ),
    );
  },
};

export const liveOfficeService = {
  worldToken(orgId: string, workspaceId: string) {
    return reqCsrf(() =>
      apiClient.post<ApiData<TokenResponse>>(
        `/api/v1/orgs/${orgId}/workspaces/${workspaceId}/world-token`,
      ),
    );
  },
  mediaToken(orgId: string, workspaceId: string, roomId: string | null = null) {
    return reqCsrf(() =>
      apiClient.post<ApiData<TokenResponse>>(
        `/api/v1/orgs/${orgId}/workspaces/${workspaceId}/media-token`,
        { room_id: roomId },
      ),
    );
  },
  guestWorldToken(workspaceId: string) {
    return reqCsrf(() =>
      apiClient.post<ApiData<TokenResponse>>(`/api/v1/guest/world-token`, {
        workspace_id: workspaceId,
      }),
    );
  },
  guestMediaToken(workspaceId: string) {
    return reqCsrf(() =>
      apiClient.post<ApiData<TokenResponse>>(`/api/v1/guest/media-token`, {
        workspace_id: workspaceId,
      }),
    );
  },
  muteParticipant(
    orgId: string,
    workspaceId: string,
    roomId: string,
    muted: boolean,
    identity?: string | null,
  ) {
    return reqCsrf(() =>
      apiClient.post<ApiMessage>(
        `/api/v1/orgs/${orgId}/workspaces/${workspaceId}/rooms/${roomId}/meeting/mute`,
        { muted, ...(identity ? { identity } : {}) },
      ),
    );
  },
  setScreenShareAllowed(
    orgId: string,
    workspaceId: string,
    roomId: string,
    allowed: boolean,
    identity?: string | null,
  ) {
    return reqCsrf(() =>
      apiClient.put<ApiMessage>(
        `/api/v1/orgs/${orgId}/workspaces/${workspaceId}/rooms/${roomId}/meeting/screen-share`,
        { allowed, ...(identity ? { identity } : {}) },
      ),
    );
  },
  raiseHand(
    orgId: string,
    workspaceId: string,
    roomId: string,
    raised: boolean,
  ) {
    return reqCsrf(() =>
      apiClient.put<ApiMessage>(
        `/api/v1/orgs/${orgId}/workspaces/${workspaceId}/rooms/${roomId}/meeting/hand`,
        { raised },
      ),
    );
  },
  guestRaiseHand(workspaceId: string, roomId: string, raised: boolean) {
    return reqCsrf(() =>
      apiClient.put<ApiMessage>(`/api/v1/guest/meeting/hand`, {
        workspace_id: workspaceId,
        room_id: roomId,
        raised,
      }),
    );
  },
  hands(
    orgId: string,
    workspaceId: string,
    roomId: string,
    identity?: string,
  ) {
    return reqCsrf(() =>
      apiClient.post<ApiData<unknown>>(
        `/api/v1/orgs/${orgId}/workspaces/${workspaceId}/rooms/${roomId}/meeting/hands`,
        identity ? { identity } : {},
      ),
    );
  },
  startRecording(
    orgId: string,
    workspaceId: string,
    roomId: string,
    consent: "yes" | "no" = "yes",
  ) {
    return reqCsrf(() =>
      apiClient.post<ApiData<unknown>>(
        `/api/v1/orgs/${orgId}/workspaces/${workspaceId}/rooms/${roomId}/recordings`,
        { consent },
      ),
    );
  },
  getRoomConversation(orgId: string, workspaceId: string, roomId: string) {
    return req(() =>
      apiClient.get<ApiData<Record<string, unknown>>>(
        `/api/v1/orgs/${orgId}/workspaces/${workspaceId}/rooms/${roomId}/conversation`,
      ),
    );
  },
  sendConversationMessage(orgId: string, conversationId: string, body: string) {
    return reqCsrf(() =>
      apiClient.post<ApiData<unknown>>(
        `/api/v1/orgs/${orgId}/conversations/${conversationId}/messages`,
        { body },
      ),
    );
  },
};

export const presenceService = {
  list(orgId: string) {
    return req(() =>
      apiClient.get<ApiData<unknown[]>>(`/api/v1/orgs/${orgId}/presence`),
    );
  },
  update(
    orgId: string,
    connectionId: string,
    action: "join" | "heartbeat" | "leave" | "break_start" | "break_end",
    place?: string | null,
  ) {
    return reqCsrf(() =>
      apiClient.post<ApiMessage>(`/api/v1/orgs/${orgId}/presence`, {
        connection_id: connectionId,
        action,
        ...(place !== undefined ? { place } : {}),
      }),
    );
  },
};