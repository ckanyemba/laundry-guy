import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";

export class HttpError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) return next(err);
  if (err instanceof ZodError) {
    const fields = err.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message }));
    res.status(400).json({ error: "Please check the details and try again.", fields });
    return;
  }
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  // Errors from express.json(), such as malformed or oversized bodies.
  if (err?.expose && err.status >= 400 && err.status < 500) {
    res.status(err.status).json({ error: "The request could not be read." });
    return;
  }
  console.error(err);
  res.status(500).json({ error: "Something went wrong. Please try again." });
};
