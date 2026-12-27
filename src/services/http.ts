import { apiClient, ensureCsrfCookie, normalizeApiError } from "@/services/apiClient";

export async function req<T>(fn: () => Promise<{ data: T }>): Promise<T> {
  try {
    const { data } = await fn();
    return data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function reqCsrf<T>(fn: () => Promise<{ data: T }>): Promise<T> {
  const ensureFreshCsrf = async () => {
    try {
      await ensureCsrfCookie();
    } catch (error) {
      throw normalizeApiError(error);
    }
  };

  await ensureFreshCsrf();
  try {
    return await req(fn);
  } catch (error) {

    if ((error as { status?: number } | null)?.status !== 419) throw error;
    await ensureFreshCsrf();
    return req(fn);
  }
}

export { apiClient };
