import "server-only";
import type { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { AppError } from "@/errors/app-error";
import { fail } from "@/lib/api-response";
import { logger } from "@/lib/logger";
import { getRequestContext } from "@/lib/request-context";

type RouteHandler<TContext = unknown> = (
  req: NextRequest,
  context: TContext,
) => Promise<NextResponse>;

function isMongoDuplicateError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === 11000
  );
}

function isMongooseCastError(error: unknown): boolean {
  return error instanceof Error && error.name === "CastError";
}

export function withErrorHandler<TContext = unknown>(handler: RouteHandler<TContext>): RouteHandler<TContext> {
  return async (req: NextRequest, context: TContext): Promise<NextResponse> => {
    const ctx = getRequestContext(req);
    try {
      const response = await handler(req, context);
      response.headers.set("X-Request-Id", ctx.requestId);
      return response;
    } catch (error: unknown) {
      let res: NextResponse;

      if (error instanceof AppError) {
        res = fail(error.statusCode, error.message, {
          code: error.code,
          requestId: ctx.requestId,
        });
        if (error.statusCode === 429 && typeof error.extra?.retryAfter === "number") {
          res.headers.set("Retry-After", String(error.extra.retryAfter));
        }
      } else if (error instanceof ZodError) {
        const errors = error.issues.map((issue) => ({
          field: issue.path.join(".") || "body",
          message: issue.message,
        }));
        res = fail(400, "Validation failed", {
          code: "VALIDATION_ERROR",
          errors,
          requestId: ctx.requestId,
        });
      } else if (error instanceof SyntaxError) {
        res = fail(400, "Invalid JSON payload", {
          code: "INVALID_JSON",
          requestId: ctx.requestId,
        });
      } else if (isMongoDuplicateError(error)) {
        res = fail(409, "Resource already exists", {
          code: "DUPLICATE_RESOURCE",
          requestId: ctx.requestId,
        });
      } else if (isMongooseCastError(error)) {
        res = fail(400, "Invalid identifier format", {
          code: "INVALID_ID",
          requestId: ctx.requestId,
        });
      } else {
        logger.error("Unhandled API error", {
          requestId: ctx.requestId,
          path: req.nextUrl.pathname,
          method: req.method,
          error: error instanceof Error ? error.message : "Unknown error",
        });
        res = fail(500, "Something went wrong", {
          code: "INTERNAL_ERROR",
          requestId: ctx.requestId,
        });
      }

      res.headers.set("X-Request-Id", ctx.requestId);
      return res;
    }
  };
}

