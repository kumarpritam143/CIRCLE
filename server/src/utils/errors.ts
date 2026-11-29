import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { ZodType } from "zod";

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = "HttpError";
  }
}

export const asyncHandler = (
  handler: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
): RequestHandler => (req, res, next) => {
  void handler(req, res, next).catch(next);
};

export function parseInput<T>(schema: ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw new HttpError(400, "Request validation failed", result.error.issues);
  }
  return result.data;
}

export function requireCurrentUser(res: Response): NonNullable<Express.Locals["currentUser"]> {
  const user = res.locals.currentUser;
  if (!user) {
    throw new HttpError(401, "Authentication required");
  }
  return user;
}

export function getPathParam(req: Request, name: string): string {
  const value = req.params[name];
  if (typeof value !== "string" || value.length === 0) {
    throw new HttpError(400, `Invalid ${name}`);
  }
  return value;
}
