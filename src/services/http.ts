import { apiClient, ensureCsrfCookie, normalizeApiError } from "@/services/apiClient";

/** GET-style call with normalized errors. */
export async function req<T>(fn: () => Promise<{ data: T }>): Promise<T> {
  try {
    const { data } = await fn();
    return data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

/** Mutating call — grabs the CSRF cookie first (Sanctum). */
export async function reqCsrf<T>(fn: () => Promise<{ data: T }>): Promise<T> {
  await ensureCsrfCookie();
  return req(fn);
}

export { apiClient };
