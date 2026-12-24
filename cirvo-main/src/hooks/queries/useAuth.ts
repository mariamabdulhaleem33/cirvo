import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  apiClient,
  ensureCsrfCookie,
  logoutRequest,
  normalizeApiError,
} from "@/services/apiClient";
import {
  clearSavedOrgId,
  extractAuthUser,
  resolveActiveMembership,
  setSavedOrgId,
} from "@/lib/auth";
import type { ForgotPasswordPayload, LoginResponse, MeResponse, MessageResponse, RegisterCompanyPayload, RegisterCompanyResponse, ResetPasswordPayload } from "@/types/auth";

export const AUTH_QUERY_KEYS = {
  all: ["auth"] as const,
  me: ["auth", "me"] as const,
};

export function useLoginMutation() {
  const queryClient = useQueryClient();

  return useMutation<
    { status: number; data: LoginResponse },
    ReturnType<typeof normalizeApiError>,
    { phone: string; password: string }
  >({
    mutationFn: async ({ phone, password }) => {
      try {
        await ensureCsrfCookie();
        const response = await apiClient.post<LoginResponse>(
          "/api/v1/auth/login",
          { phone, password },
          { validateStatus: (status) => status === 200 || status === 202 },
        );
        return { status: response.status, data: response.data };
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
    onSuccess: ({ status, data }) => {
      if (status === 200) {
        const user = extractAuthUser(data);
        if (user) {
          queryClient.setQueryData(AUTH_QUERY_KEYS.me, data);
          const active = resolveActiveMembership(user.memberships ?? []);
          if (active?.organization?.id) setSavedOrgId(active.organization.id);
        }
      }
    },
  });
}

export function useVerifyLoginOtpMutation() {
  const queryClient = useQueryClient();

  return useMutation<
    MeResponse,
    ReturnType<typeof normalizeApiError>,
    { phone: string; code: string; challenge_token?: string }
  >({
    mutationFn: async (payload) => {
      try {
        await ensureCsrfCookie();
        const { data } = await apiClient.post<MeResponse>(
          "/api/v1/auth/login/verify",
          payload,
        );
        return data;
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
    onSuccess: (data) => {
      queryClient.setQueryData(AUTH_QUERY_KEYS.me, data);
      const user = extractAuthUser(data);
      const active = resolveActiveMembership(user?.memberships ?? []);
      if (active?.organization?.id) setSavedOrgId(active.organization.id);
    },
  });
}


export function useRegisterCompanyMutation() {
  return useMutation<
    RegisterCompanyResponse,
    ReturnType<typeof normalizeApiError>,
    RegisterCompanyPayload
  >({
    mutationFn: async (payload) => {
      try {
        await ensureCsrfCookie();
        const { data } = await apiClient.post<RegisterCompanyResponse>(
          "/api/v1/auth/register",
          payload
        );
        return data;
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
  });
}

export function useForgotPasswordMutation() {
  return useMutation({
    mutationFn: async (payload: ForgotPasswordPayload) => {
      const { data } = await apiClient.post<MessageResponse>(
        "/api/v1/auth/password/code",
        payload
      );
      return data;
    },
  });
}

export function useResetPasswordMutation() {
  return useMutation({
    mutationFn: async (payload: ResetPasswordPayload) => {
      const { data } = await apiClient.post<MessageResponse>(
        "/api/v1/auth/password/reset",
        payload
      );
      return data;
    },
  });
}

export function useLogoutMutation() {
  const queryClient = useQueryClient();

  return useMutation<void, ReturnType<typeof normalizeApiError>, void>({
    mutationFn: async () => {
      try {
        await logoutRequest();
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
    onSettled: async () => {
      clearSavedOrgId();
      // Wipe EVERYTHING: the current-user query lives under ["current-user"],
      // and org data must not leak into the next account on this browser.
      // (Previously only ["auth"] was cleared, so GuestRoute kept seeing the
      // cached user and bounced you back to the dashboard until a refresh.)
      await queryClient.cancelQueries();
      queryClient.clear();
    },
  });
}
