export function apiErrorMessage(error: unknown, fallback: string): string {
  const { status = 0, message } = (error ?? {}) as { status?: number; message?: unknown };
  if (status === 0 || status === 500) return fallback;
  return typeof message === "string" && message.trim() ? message : fallback;
}
