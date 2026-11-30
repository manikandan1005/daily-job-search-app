import "server-only";
import { randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";

export interface RequestContext {
  requestId: string;
  ip: string;
  userAgent: string;
}

export function getRequestContext(req: NextRequest): RequestContext {
  return {
    requestId: req.headers.get("x-request-id") ?? randomUUID(),
    ip:
      req.headers.get("x-real-ip") ??
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      "unknown",
    userAgent: (req.headers.get("user-agent") ?? "").slice(0, 512),
  };
}

