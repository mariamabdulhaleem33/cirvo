import { reqCsrf, apiClient } from "@/services/http";
import type { AvatarConfig } from "@/types/api";
import type { MeResponse } from "@/types/auth";

export const profileService = {

  updateSecurity(payload: { two_factor_enabled: boolean; password: string }) {
    return reqCsrf(() => apiClient.patch<MeResponse>("/api/v1/me", payload));
  },

  updateAvatar(avatar: AvatarConfig | null) {
    return reqCsrf(() => apiClient.put<MeResponse>("/api/v1/me/avatar", { avatar }));
  },
};
