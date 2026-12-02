import type { Request, Response, NextFunction } from "express";
import { timingSafeEqual } from "crypto";
import { ApiError } from "../utils/ApiError.js";

export const authenticateApiKey = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  const apiKey = req.headers["x-api-key"];
  const validApiKey = process.env.API_KEY;

  if (!validApiKey) {
    return next(new ApiError(500, "API authentication is not configured"));
  }

  if (typeof apiKey !== "string") {
    return next(new ApiError(401, "API key is missing or invalid"));
  }

  const provided = Buffer.from(apiKey);
  const expected = Buffer.from(validApiKey);

  if (
    provided.length !== expected.length ||
    !timingSafeEqual(provided, expected)
  ) {
    return next(new ApiError(401, "API key is missing or invalid"));
  }

  next();
};
