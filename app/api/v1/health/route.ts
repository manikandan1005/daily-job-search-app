import { healthCheckController } from "@/modules/health/health.controller";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = healthCheckController;

