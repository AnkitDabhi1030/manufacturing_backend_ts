// middlewares/errorHandler.ts
import { Request, Response, NextFunction } from "express";

export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  console.error("❌ Error:", err);

  const statusCode = err.statusCode || 400;
  const message =
    err.message || "Bad Request. Please try again later.";

  res.status(statusCode).json({
    success:"FAILURE",
    error: true,
    message,
  });
}
