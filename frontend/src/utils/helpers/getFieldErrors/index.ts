import { ApiError } from "@utils/helpers/api";

export const getFieldErrors = (
  error: unknown,
): Record<string, string[]> | undefined =>
  error instanceof ApiError ? error.body.errors : undefined;
