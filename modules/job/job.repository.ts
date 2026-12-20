import "server-only";
import { connectDB } from "@/lib/db";
import type { CreateJobInput, JobListQuery } from "./job.schema";
import { JobModel, type JobDoc } from "./job.model";
import { trusted } from "mongoose";

function match(s: string) {
  return new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
}
function visible(): { $and: Record<string, unknown>[] } {
  return {
    $and: [
      {
        $or: [{ status: "published" }, { status: trusted({ $exists: false }) }],
      },
      {
        $or: [
          { "job_detail.deadline": trusted({ $exists: false }) },
          { "job_detail.deadline": "" },
          { "job_detail.deadline": trusted({ $gte: indiaDate() }) },
        ],
      },
    ],
  };
}
export function indiaDate() {
  return new Date(Date.now() + 19800000).toISOString().slice(0, 10);
}
export const jobRepository = {
  async findMany(q: JobListQuery) {
    await connectDB();
    const clauses: Record<string, unknown>[] = [...visible().$and];
    if (q.exclude) clauses.push({ publicId: trusted({ $ne: q.exclude }) });
    if (q.type) clauses.push({ "job_detail.categories.label": match(q.type) });
    if (q.search)
      clauses.push({
        $or: [
          "title",
          "categories.label",
          "overview.value",
          "technicalSkills",
          "tags",
        ].map((k) => ({ ["job_detail." + k]: match(q.search!) })),
      });
    for (const [label, value] of Object.entries({
      Company: q.company,
      Location: q.location,
      Batch: q.batch,
      Qualification: q.qualification,
      "Work Mode": q.mode,
    })) {
      if (!value) continue;
      const re = match(value);
      const field = {
        "job_detail.overview": trusted({ $elemMatch: { label, value: re } }),
      };
      clauses.push(
        label === "Batch" || label === "Qualification"
          ? {
              $or: [
                field,
                {
                  "job_detail.eligibility": trusted({
                    $elemMatch: {
                      key:
                        label === "Batch"
                          ? /batch|graduation|passing/i
                          : /qualification|education|degree/i,
                      value: re,
                    },
                  }),
                },
              ],
            }
          : field,
      );
    }
    const filter = { $and: clauses };
    const [items, total] = await Promise.all([
      JobModel.find(filter)
        .select(
          "publicId created_date job_detail.title job_detail.description job_detail.author job_detail.banner job_detail.categories job_detail.overview job_detail.deadline",
        )
        .sort({ created_date: -1, _id: -1 })
        .skip((q.page - 1) * q.limit)
        .limit(q.limit)
        .maxTimeMS(5000)
        .lean<JobDoc[]>(),
      JobModel.countDocuments(filter).maxTimeMS(5000),
    ]);
    return { items, total };
  },
  async findByPublicId(publicId: string) {
    await connectDB();
    return JobModel.findOne({ publicId, ...visible() })
      .select("publicId created_date job_detail")
      .lean<JobDoc | null>();
  },
  async create(input: CreateJobInput): Promise<JobDoc> {
    await connectDB();
    return (await JobModel.create({ job_detail: input })).toObject() as JobDoc;
  },
};
