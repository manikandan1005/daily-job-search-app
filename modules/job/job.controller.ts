import "server-only";
import type { NextRequest } from "next/server";
import { withErrorHandler } from "@/errors/error-handler";
import { ok } from "@/lib/api-response";
import {
  jobIdParamSchema,
  jobListQuerySchema,
} from "@/modules/job/job.schema";
import { jobService } from "@/modules/job/job.service";
import { jobView } from "@/modules/job/job.view";

export const getJobsListController = withErrorHandler(async (req: NextRequest) => {
  const searchParams = req.nextUrl.searchParams;
  const parsed = jobListQuerySchema.safeParse(Object.fromEntries(searchParams));

  if (!parsed.success) {
    throw parsed.error;
  }

  const { items, pagination } = await jobService.listJobs(parsed.data);
  return ok("Jobs fetched successfully", jobView.toPaginatedList(items, pagination));
});

export const getJobDetailsController = withErrorHandler<{
  params: Promise<{ id: string }>;
}>(async (_req: NextRequest, context) => {
  const params = await context.params;
  const parsed = jobIdParamSchema.safeParse(params);

  if (!parsed.success) {
    throw parsed.error;
  }

  const job = await jobService.getJobById(parsed.data.id);
  return ok("Job details fetched successfully", jobView.toDetail(job));
});

