import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  apiClient,
  ensureCsrfCookie,
  logoutRequest,
  normalizeApiError,
  type ApiErrorShape,
} from "@/services/apiClient";
import {
  clearSavedOrgId,
  extractAuthUser,
  resolveActiveMembership,
  setSavedOrgId,
} from "@/lib/auth";
import type { ForgotPasswordPayload, LoginResponse, MeResponse, MessageResponse, RegisterCompanyPayload, RegisterCompanyResponse, ResetPasswordPayload } from "@/types/auth";
const AUTH_QUERY_KEYS = {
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
    { code: string }
  >({
    mutationFn: async ({ code }) => {
      try {
        await ensureCsrfCookie();
        const { data } = await apiClient.post<MeResponse>(
          "/api/v1/auth/login/verify",
          { code },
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

export function useResendLoginCodeMutation() {
  return useMutation<MessageResponse, ReturnType<typeof normalizeApiError>, void>({
    mutationFn: async () => {
      try {
        await ensureCsrfCookie();
        const { data } = await apiClient.post<MessageResponse>(
          "/api/v1/auth/login/code",
        );
        return data;
      } catch (error) {
        throw normalizeApiError(error);
      }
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

async function postAuthWithCsrf<TResponse, TBody>(
  url: string,
  body: TBody
): Promise<TResponse> {
  const send = async () => {
    await ensureCsrfCookie();
    const { data } = await apiClient.post<TResponse>(url, body);
    return data;
  };

  try {
    return await send();
  } catch (error) {
    const apiError = normalizeApiError(error);
    if (apiError.status !== 419) throw apiError;

    try {
      return await send();
    } catch (retryError) {
      throw normalizeApiError(retryError);
    }
  }
}

function sendPasswordResetCode(
  payload: ForgotPasswordPayload
): Promise<MessageResponse> {
  return postAuthWithCsrf<MessageResponse, ForgotPasswordPayload>(
    "/api/v1/auth/password/code",
    payload
  );
}

function resetPasswordWithCode(
  payload: ResetPasswordPayload
): Promise<MessageResponse> {
  return postAuthWithCsrf<MessageResponse, ResetPasswordPayload>(
    "/api/v1/auth/password/reset",
    payload
  );
}

export function useForgotPasswordMutation() {
  return useMutation<MessageResponse, ApiErrorShape, ForgotPasswordPayload>({
    mutationFn: sendPasswordResetCode,
  });
}

export function useResetPasswordMutation() {
  return useMutation<MessageResponse, ApiErrorShape, ResetPasswordPayload>({
    mutationFn: resetPasswordWithCode,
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

      await queryClient.cancelQueries();
      queryClient.clear();
    },
  });
}
