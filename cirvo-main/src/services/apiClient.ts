import axios, { AxiosError } from "axios";

export interface ApiErrorShape {
  status: number;
  message: string;
  errors?: Record<string, string[]>;
}

const rawBaseUrl =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "";

export const API_ORIGIN = rawBaseUrl.replace(/\/+$/, "");

function getCookieValue(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));
  if (!match) return null;
  return decodeURIComponent(match.split("=").slice(1).join("="));
}

export const apiClient = axios.create({
  baseURL: API_ORIGIN,
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: "XSRF-TOKEN",
  xsrfHeaderName: "X-XSRF-TOKEN",
  headers: {
    Accept: "application/json",
    "X-Requested-With": "XMLHttpRequest",
  },
});

apiClient.interceptors.request.use((config) => {
  const method = (config.method ?? "get").toLowerCase();
  if (!["get", "head", "options"].includes(method)) {
    const xsrfToken = getCookieValue("XSRF-TOKEN");
    if (xsrfToken) {
      config.headers = config.headers ?? {};
      config.headers["X-XSRF-TOKEN"] = xsrfToken;
    }
  }
  return config;
});

let csrfPromise: Promise<void> | null = null;

export async function ensureCsrfCookie(): Promise<void> {
  if (!csrfPromise) {
    csrfPromise = apiClient
      .get("/sanctum/csrf-cookie")
      .then(() => undefined)
      .finally(() => {
        csrfPromise = null;
      });
  }
  return csrfPromise;
}

export function normalizeApiError(error: unknown): ApiErrorShape {
  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError<{
      message?: string;
      errors?: Record<string, string[]>;
    }>;
    const status = axiosErr.response?.status ?? 0;
    const message =
      axiosErr.response?.data?.message ??
      axiosErr.message ??
      "Unexpected network error.";
    return {
      status,
      message,
      errors: axiosErr.response?.data?.errors,
    };
  }
  return {
    status: 0,
    message: "Unexpected error occurred.",
  };
}

export async function logoutRequest(): Promise<void> {
  await ensureCsrfCookie();
  await apiClient.post("/api/v1/auth/logout");
}