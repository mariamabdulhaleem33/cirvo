import { apiErrorMessage } from "@/lib/apiError";

export function errorStatus(error: unknown): number | undefined {
  const shape = (error ?? {}) as {
    status?: unknown;
    response?: { status?: unknown };
  };
  if (typeof shape.status === "number") return shape.status;
  if (typeof shape.response?.status === "number") return shape.response.status;
  return undefined;
}

export function studentCreateErrorDetail(error: unknown): string | null {
  if (error instanceof Error && !("status" in error) && !("response" in error)) {
    return error.message || null;
  }
  const shape = (error ?? {}) as {
    status?: number;
    message?: unknown;
    errors?: Record<string, string[]>;
    response?: {
      status?: number;
      data?: { message?: string; errors?: Record<string, string[]> };
    };
  };
  const status =
    typeof shape.status === "number"
      ? shape.status
      : typeof shape.response?.status === "number"
        ? shape.response.status
        : 0;
  const errors = shape.errors ?? shape.response?.data?.errors;
  const fieldMessage = errors ? Object.values(errors).flat()[0] : undefined;
  const message =
    fieldMessage ?? shape.response?.data?.message ?? shape.message;
  const clean = apiErrorMessage({ status, message }, "");
  return clean || null;
}
