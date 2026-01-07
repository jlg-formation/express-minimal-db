import type { Response } from "express";

export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "INVALID_CREDENTIALS"
  | "EMAIL_ALREADY_EXISTS"
  | "INTERNAL_ERROR";

type ApiErrorBody =
  | { error: ApiErrorCode }
  | { error: ApiErrorCode; details: unknown };

export const sendError = (
  res: Response,
  status: number,
  code: ApiErrorCode,
  details?: unknown
) => {
  const body: ApiErrorBody =
    details === undefined ? { error: code } : { error: code, details };
  return res.status(status).json(body);
};
