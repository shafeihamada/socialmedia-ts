import type { NextFunction, Request, Response } from "express";
import { ApplicationException } from "../exceptions";

export const errorHandler = (
  err: ApplicationException | Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const status = err instanceof ApplicationException ? err.status : 500;
  res.status(status).json({
    message: err.message || "internal server error",
    ...(process.env.NODE_ENV === "production" ? {} : { stack: err.stack }),
  });
};