import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  apiClient,
  ensureCsrfCookie,
  logoutRequest,
  normalizeApiError,
} from "@/services/apiClient";
import {
  buildAuthState,
  clearSavedOrgId,
  extractAuthUser,
  setSavedOrgId,
} from "@/lib/auth";
import type { LoginResponse, MeResponse, RegisterCompanyPayload, RegisterCompanyResponse } from "@/types/auth";

export const AUTH_QUERY_KEYS = {
  all: ["auth"] as const,
  me: ["auth", "me"] as const,
};

export function useMeQuery(enabled = true) {
  const query = useQuery<MeResponse, ReturnType<typeof normalizeApiError>>({
    queryKey: AUTH_QUERY_KEYS.me,
    enabled,
    retry: false,
    queryFn: async () => {
      try {
        const { data } = await apiClient.get<MeResponse>("/api/v1/me");
        return data;
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
  });

  return {
    ...query,
    authState: buildAuthState(query.data),
  };
}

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
          const firstOrg = user.memberships?.[0]?.organization;
          if (firstOrg?.id) setSavedOrgId(firstOrg.id);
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
      const firstOrg = user?.memberships?.[0]?.organization;
      if (firstOrg?.id) setSavedOrgId(firstOrg.id);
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
  return useMutation<
    unknown,
    ReturnType<typeof normalizeApiError>,
    { phone: string }
  >({
    mutationFn: async ({ phone }) => {
      try {
        await ensureCsrfCookie();
        const { data } = await apiClient.post("/api/v1/auth/password/code", {
          phone,
        });
        return data;
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
  });
}

export function useResetPasswordMutation() {
  return useMutation<
    unknown,
    ReturnType<typeof normalizeApiError>,
    {
      phone: string;
      code: string;
      password: string;
      password_confirmation: string;
    }
  >({
    mutationFn: async (payload) => {
      try {
        await ensureCsrfCookie();
        const { data } = await apiClient.post(
          "/api/v1/auth/password/reset",
          payload,
        );
        return data;
      } catch (error) {
        throw normalizeApiError(error);
      }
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
      await queryClient.cancelQueries({ queryKey: AUTH_QUERY_KEYS.all });
      queryClient.setQueryData(AUTH_QUERY_KEYS.me, null);
      queryClient.removeQueries({ queryKey: AUTH_QUERY_KEYS.all });
    },
  });
}
