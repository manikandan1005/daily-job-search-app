import "server-only";
import { AppError } from "@/errors/app-error";
import { jobRepository } from "@/modules/job/job.repository";
import type { CreateJobInput, JobListQuery } from "@/modules/job/job.schema";
import type { JobDoc } from "@/modules/job/job.model";

export const jobService = {
  async listJobs(query: JobListQuery) {
    const { items, total } = await jobRepository.findMany(query);
    const totalPages = Math.max(1, Math.ceil(total / query.limit));
    return {
      items,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages,
      },
    };
  },

  async createJob(input: CreateJobInput): Promise<JobDoc> {
    return jobRepository.create(input);
  },

  async getJobById(publicId: string): Promise<JobDoc> {
    const job = await jobRepository.findByPublicId(publicId);
    if (!job) {
      throw new AppError(404, "JOB_NOT_FOUND", "Job not found");
    }
    return job;
  },
};

