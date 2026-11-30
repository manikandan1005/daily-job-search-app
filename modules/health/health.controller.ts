import "server-only";
import { withErrorHandler } from "@/errors/error-handler";
import { ok } from "@/lib/api-response";

export const healthCheckController = withErrorHandler(async () => {
  return ok("Server start", { healthy: true });
});

