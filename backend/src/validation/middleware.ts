import type { NextFunction, Request, Response } from "express";
import type { z } from "zod";
import { formatZodIssues } from "./zod.js";

type RequestLocation = "body" | "params" | "query";

function validateRequestPart<TSchema extends z.ZodType>(
  location: RequestLocation,
  schema: TSchema,
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[location]);

    if (!result.success) {
      res.status(400).json({
        message: `Invalid request ${location}`,
        errors: formatZodIssues(result.error),
      });
      return;
    }

    (req as unknown as Record<RequestLocation, unknown>)[location] = result.data;
    next();
  };
}

export const validateBody = <TSchema extends z.ZodType>(schema: TSchema) =>
  validateRequestPart("body", schema);

export const validateParams = <TSchema extends z.ZodType>(schema: TSchema) =>
  validateRequestPart("params", schema);

export const validateQuery = <TSchema extends z.ZodType>(schema: TSchema) =>
  validateRequestPart("query", schema);

