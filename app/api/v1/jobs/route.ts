import { getJobsListController } from "@/modules/job/job.controller";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = getJobsListController;
