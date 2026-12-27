import { req, reqCsrf, apiClient } from "@/services/http";
import type { ApiData, ApiPaginated } from "@/types/api";

export type PlatformOrgStatus = "pending" | "active" | "rejected" | "suspended";

interface PlatformOrgContact {
  name?: string;
  phone?: string;
}

export interface PlatformOrg {
  id: string;
  name: string;
  slug?: string;
  timezone?: string;
  status: PlatformOrgStatus;
  student_count?: string | null;
  rejection_reason?: string | null;
  contact?: PlatformOrgContact | null;
  created_at?: string;
  [key: string]: unknown;
}

export type PlatformContactMessageStatus = "open" | "handled";

export interface PlatformContactMessage {
  id: string;
  name: string;
  organization: string;
  email: string;
  phone?: string | null;
  team_size?: string | null;
  message: string;
  locale?: "en" | "ar" | string;
  handled_at?: string | null;
  created_at?: string;
}

export type PlatformContactMessagesResponse = Omit<
  ApiPaginated<PlatformContactMessage>,
  "meta"
> & {
  meta?: ApiPaginated<PlatformContactMessage>["meta"] & { open?: number };
};

export interface PlatformContactMessagesQuery {
  status?: PlatformContactMessageStatus;
  page?: number;
}

export const platformService = {

  listOrgs(status?: PlatformOrgStatus) {
    return req(() =>
      apiClient.get<ApiData<PlatformOrg[]>>("/api/v1/platform/organizations", {
        params: status ? { status } : undefined,
      }),
    );
  },
  approve(orgId: string) {
    return reqCsrf(() =>
      apiClient.post<ApiData<PlatformOrg>>(
        `/api/v1/platform/organizations/${orgId}/approve`,
      ),
    );
  },
  reject(orgId: string, reason: string) {
    return reqCsrf(() =>
      apiClient.post<ApiData<PlatformOrg>>(
        `/api/v1/platform/organizations/${orgId}/reject`,
        { reason },
      ),
    );
  },
  suspend(orgId: string) {
    return reqCsrf(() =>
      apiClient.post<ApiData<PlatformOrg>>(
        `/api/v1/platform/organizations/${orgId}/suspend`,
      ),
    );
  },
  reactivate(orgId: string) {
    return reqCsrf(() =>
      apiClient.post<ApiData<PlatformOrg>>(
        `/api/v1/platform/organizations/${orgId}/reactivate`,
      ),
    );
  },

  listContactMessages(params: PlatformContactMessagesQuery = {}) {
    return req(() =>
      apiClient.get<PlatformContactMessagesResponse>(
        "/api/v1/platform/contact-messages",
        {
          params: {
            ...(params.status ? { status: params.status } : {}),
            ...(params.page && params.page > 1 ? { page: params.page } : {}),
          },
        },
      ),
    );
  },
  setContactMessageHandled(messageId: string, handled: boolean) {
    return reqCsrf(() =>
      apiClient.patch<ApiData<PlatformContactMessage>>(
        `/api/v1/platform/contact-messages/${messageId}`,
        { handled },
      ),
    );
  },
};
