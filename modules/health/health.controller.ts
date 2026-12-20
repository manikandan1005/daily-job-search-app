import "server-only";
import { withErrorHandler } from "@/errors/error-handler";
import { ok } from "@/lib/api-response";
import { connectDB } from "@/lib/db";
import { AppError } from "@/errors/app-error";

export const healthCheckController = withErrorHandler(async () => {
  try {
    const db = (await connectDB()).connection.db;
    if (!db) throw new Error();
    await db.command({ ping: 1 }, { timeoutMS: 3000 });
    return ok("Ready", { healthy: true });
  } catch {
    throw new AppError(503, "NOT_READY", "Database unavailable");
  }
});
