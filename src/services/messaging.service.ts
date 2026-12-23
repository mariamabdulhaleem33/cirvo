import { req, reqCsrf, apiClient } from "@/services/http";
import type {
  ApiChatMessage,
  ApiConversation,
  ApiData,
  ApiNotification,
} from "@/types/api";

/** Conversations, room chat, and notifications. */

export interface MessagesQuery {
  after?: string;
  before?: string;
}

export const conversationsService = {
  list(orgId: string) {
    return req(() =>
      apiClient.get<ApiData<ApiConversation[]>>(`/api/v1/orgs/${orgId}/conversations`),
    );
  },
  /** Open (or create) the direct conversation with a member. */
  create(orgId: string, membershipId: string) {
    return reqCsrf(() =>
      apiClient.post<ApiData<ApiConversation>>(`/api/v1/orgs/${orgId}/conversations`, {
        membership_id: membershipId,
      }),
    );
  },
  /** The chat channel attached to an office room. */
  roomConversation(orgId: string, workspaceId: string, roomId: string) {
    return req(() =>
      apiClient.get<ApiData<ApiConversation>>(
        `/api/v1/orgs/${orgId}/workspaces/${workspaceId}/rooms/${roomId}/conversation`,
      ),
    );
  },
  messages(orgId: string, conversationId: string, params?: MessagesQuery) {
    return req(() =>
      apiClient.get<ApiData<ApiChatMessage[]>>(
        `/api/v1/orgs/${orgId}/conversations/${conversationId}/messages`,
        { params },
      ),
    );
  },
  sendMessage(orgId: string, conversationId: string, body: string) {
    return reqCsrf(() =>
      apiClient.post<ApiData<ApiChatMessage>>(
        `/api/v1/orgs/${orgId}/conversations/${conversationId}/messages`,
        { body },
      ),
    );
  },
};

export const notificationsService = {
  list(orgId: string) {
    return req(() =>
      apiClient.get<ApiData<ApiNotification[]>>(`/api/v1/orgs/${orgId}/notifications`),
    );
  },
  markRead(orgId: string, ids: (string | number)[]) {
    return reqCsrf(() =>
      apiClient.post(`/api/v1/orgs/${orgId}/notifications/read`, { ids }),
    );
  },
};
