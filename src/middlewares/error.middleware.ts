import type { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/ApiError.js";

export const errorHandler = (
  error: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  const statusCode = error instanceof ApiError ? error.statusCode : 500;

  const message =
    error instanceof ApiError ? error.message : "Internal server error";

  res.status(statusCode).json({
    success: false,
    message,
    ...(error instanceof ApiError && error.errors
      ? { errors: error.errors }
      : {}),
  });
};
