import { reqCsrf, apiClient } from "@/services/http";
import type { MeResponse } from "@/types/auth";

/** Own account settings (PATCH /me). */
export const profileService = {
  /** Turn two-step verification on/off; the current password confirms it. */
  updateSecurity(payload: { two_factor_enabled: boolean; password: string }) {
    return reqCsrf(() => apiClient.patch<MeResponse>("/api/v1/me", payload));
  },
};
