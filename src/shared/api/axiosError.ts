import axios from "axios";

/**
 * Error envelope per API spec §9.2:
 * { "error": { "code": string, "message": string, "details"?: unknown }, "requestId": string }
 */
export class ApiError extends Error {
  readonly status?: number;
  readonly code?: string;
  readonly details?: unknown;
  readonly requestId?: string;
  constructor(
    message: string,
    status?: number,
    code?: string,
    details?: unknown,
    requestId?: string,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
    this.requestId = requestId;
  }
}

type ErrorEnvelope = {
  error?: { code?: unknown; message?: unknown; details?: unknown };
  requestId?: unknown;
  message?: unknown;
};

const asString = (value: unknown): string | undefined =>
  typeof value === "string" && value.length > 0 ? value : undefined;

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (axios.isAxiosError(error)) {
    const body = (typeof error.response?.data === "object" ? error.response?.data : undefined) as
      | ErrorEnvelope
      | undefined;
    const envelope = body?.error;
    const message =
      asString(envelope?.message) ??
      // Legacy shape kept as a fallback for non-conforming gateways.
      asString(body?.message) ??
      error.message;

    return new ApiError(
      message,
      error.response?.status,
      asString(envelope?.code) ?? error.code,
      envelope?.details,
      asString(body?.requestId),
    );
  }

  return new ApiError(
    error instanceof Error ? error.message : "An unexpected API error occurred.",
  );
}
