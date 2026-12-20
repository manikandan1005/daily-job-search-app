import "server-only";
import { randomUUID } from "node:crypto";
import { Schema, model, models, type InferSchemaType, type Model, type Types } from "mongoose";
import type { JobDetail } from "@/shared/contracts/job.contract";

const jobCategorySchema = new Schema(
  {
    label: { type: String, required: true, trim: true },
    className: { type: String, trim: true },
  },
  { _id: false },
);

const jobOverviewSchema = new Schema(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const jobEligibilitySchema = new Schema(
  {
    key: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const jobDetailSubSchema = new Schema(
  {
    source: String,
    sourceUrl: String,
    deadline: String,
    verifiedAt: String,
    instructions: String,
    article: { type: String, maxlength: 30000 },
    roleDetails: String,
    selectionProcess: String,
    compensationNotes: String,
    title: { type: String, required: true, trim: true },
    banner: { type: String, default: "" },
    description: { type: String, required: true },
    author: { type: String, required: true, trim: true },
    // Drafts may be written before the editor verifies an application URL.
    // The publishing service requires a validated link before going live.
    applyLink: { type: String, default: "", trim: true },
    categories: { type: [jobCategorySchema], default: [] },
    overview: { type: [jobOverviewSchema], default: [] },
    responsibilities: { type: [String], default: [] },
    technicalSkills: { type: [String], default: [] },
    professionalSkills: { type: [String], default: [] },
    eligibility: { type: [jobEligibilitySchema], default: [] },
    benefits: { type: [String], default: [] },
    careerGrowth: { type: [String], default: [] },
    preparationTips: { type: [String], default: [] },
    aboutCompany: { type: String, default: "" },
    tags: { type: [String], default: [] },
  },
  { _id: false },
);

const jobSchema = new Schema(
  {
    status: {type:String, enum:["draft","published","archived"], default:"draft"},
    publicId: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
      default: () => randomUUID(),
    },
    created_date: {
      type: Date,
      default: () => new Date(),
    },
    job_detail: {
      type: jobDetailSubSchema,
      required: true,
    },
  },
  {
    collection: "Job",
    timestamps: true,
  },
);

jobSchema.index({ created_date: -1 });
jobSchema.index({ "job_detail.categories.label": 1 });

export type JobDoc = Omit<InferSchemaType<typeof jobSchema>, "job_detail"> & {
  _id: Types.ObjectId;
  job_detail: JobDetail;
  createdAt: Date;
  updatedAt: Date;
};

export const JobModel = (models.Job as Model<JobDoc>) || model<JobDoc>("Job", jobSchema);

