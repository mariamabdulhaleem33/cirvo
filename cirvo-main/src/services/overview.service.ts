import { apiClient, ensureCsrfCookie, normalizeApiError } from "@/services/apiClient";

export interface OverviewQueryParams {
  team_id?: string | number;
  date?: string; // YYYY-MM-DD
  from?: string;
  to?: string;
}

export interface UpdateCorrectionPayload {
  status: "approved" | "rejected";
  note?: string;
}

async function request<T>(fn: () => Promise<{ data: T }>): Promise<T> {
  try {
    const { data } = await fn();
    return data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export const overviewService = {
  getTeams(orgId: string | number) {
    return request(() => apiClient.get(`/api/v1/orgs/${orgId}/teams`));
  },

  getDashboard(orgId: string | number, params?: OverviewQueryParams) {
    return request(() =>
      apiClient.get(`/api/v1/orgs/${orgId}/attendance/dashboard`, { params })
    );
  },

  getAttendance(orgId: string | number, params?: OverviewQueryParams) {
    return request(() =>
      apiClient.get(`/api/v1/orgs/${orgId}/attendance`, { params })
    );
  },

  getMembers(orgId: string | number, params?: { team_id?: string | number }) {
    return request(() =>
      apiClient.get(`/api/v1/orgs/${orgId}/members`, { params })
    );
  },

  getCorrectionRequests(
    orgId: string | number,
    params?: { status?: "pending" | "approved" | "rejected" }
  ) {
    return request(() =>
      apiClient.get(`/api/v1/orgs/${orgId}/correction-requests`, { params })
    );
  },

  getPresence(orgId: string | number) {
    return request(() => apiClient.get(`/api/v1/orgs/${orgId}/presence`));
  },

  async updateCorrectionRequest(
    orgId: string | number,
    requestId: string | number,
    payload: UpdateCorrectionPayload
  ) {
    try {
      await ensureCsrfCookie();
      const { data } = await apiClient.patch(
        `/api/v1/orgs/${orgId}/correction-requests/${requestId}`,
        payload
      );
      return data;
    } catch (error) {
      throw normalizeApiError(error);
    }
  },
};