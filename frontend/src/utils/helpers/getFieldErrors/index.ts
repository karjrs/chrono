import { ApiError } from "@utils/helpers/api";

// Field-level error keys from a failed API call, e.g. { endedAt: ["endBeforeStart"] }.
export const getFieldErrors = (
  error: unknown,
): Record<string, string[]> | undefined =>
  error instanceof ApiError ? error.body.errors : undefined;
