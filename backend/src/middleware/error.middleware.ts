import type { ErrorRequestHandler } from "express";
import { AppError } from "../errors/app.error.js";

export const errorHandler: ErrorRequestHandler = (
  error: unknown,
  _req,
  res,
  next,
) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof AppError) {
    res.status(error.statusCode).json({ message: error.message });
    return;
  }

  const normalizedError =
    error instanceof Error ? error : new Error(String(error));
  console.error("[server] Unhandled error:", normalizedError);
  res.status(500).json({ message: "Internal server error" });
};

