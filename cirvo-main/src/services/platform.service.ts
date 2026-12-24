import { req, reqCsrf, apiClient } from "@/services/http";
import type { ApiData } from "@/types/api";

/** Platform administration (platform admins only — no org scope). */

export type PlatformOrgStatus = "pending" | "active" | "rejected" | "suspended";

export interface PlatformOrgContact {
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

export const platformService = {
  /** All organizations; optionally filtered by lifecycle status. */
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
};
