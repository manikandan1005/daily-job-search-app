import "server-only";
import { connectDB } from "@/lib/db";
import type { CreateJobInput, JobListQuery } from "@/modules/job/job.schema";
import { JobModel, type JobDoc } from "@/modules/job/job.model";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export const jobRepository = {
  async findMany(query: JobListQuery): Promise<{ items: JobDoc[]; total: number }> {
    await connectDB();

    const filter: Record<string, unknown> = {};
    if (query.type) {
      filter["job_detail.categories.label"] = new RegExp(escapeRegex(query.type), "i");
    }
    if (query.search) {
      const pattern = new RegExp(escapeRegex(query.search), "i");
      filter.$or = [
        { "job_detail.title": pattern },
        { "job_detail.categories.label": pattern },
        { "job_detail.overview.value": pattern },
      ];
    }

    const skip = (query.page - 1) * query.limit;

    const [items, total] = await Promise.all([
      JobModel.find(filter)
        .select("publicId created_date job_detail")
        .sort({ created_date: -1 })
        .skip(skip)
        .limit(query.limit)
        .maxTimeMS(5_000)
        .lean<JobDoc[]>(),
      JobModel.countDocuments(filter).maxTimeMS(5_000),
    ]);

    return { items, total };
  },

  async findByPublicId(publicId: string): Promise<JobDoc | null> {
    await connectDB();
    return JobModel.findOne({ publicId })
      .select("publicId created_date job_detail")
      .maxTimeMS(5_000)
      .lean<JobDoc | null>();
  },

  async create(input: CreateJobInput): Promise<JobDoc> {
    await connectDB();
    const created = await JobModel.create({ job_detail: input });
    return created.toObject() as JobDoc;
  },
};

