import type { ApiErrorBody } from "@/types";

/** Thrown by the API client for any non-2xx response. Follows SRS 7.3. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields: Record<string, string>;

  constructor(status: number, body: ApiErrorBody["error"]) {
    super(body.message);
    this.name = "ApiError";
    this.status = status;
    this.code = body.code;
    this.fields = body.fields ?? {};
  }
}

const FALLBACK_MESSAGE = "Something went wrong. Please try again.";

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/** User-facing message for any thrown value. Never exposes raw codes (SRS 7.3). */
export function getErrorMessage(error: unknown): string {
  if (isApiError(error)) return error.message || FALLBACK_MESSAGE;
  return FALLBACK_MESSAGE;
}

export async function toApiError(response: Response): Promise<ApiError> {
  try {
    const body = (await response.json()) as Partial<ApiErrorBody>;
    if (body?.error?.message) return new ApiError(response.status, body.error);
  } catch {
    // fall through to the generic error
  }
  return new ApiError(response.status, { code: "unknown", message: FALLBACK_MESSAGE });
}
