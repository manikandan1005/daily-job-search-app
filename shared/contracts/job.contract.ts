import { z } from "zod";

export const jobCategoryItemSchema = z
  .object({
    label: z.string().trim().min(1).max(80),
    className: z.string().trim().max(200).optional(),
  })
  .strict();

export const jobOverviewItemSchema = z
  .object({
    label: z.string().trim().min(1).max(80),
    value: z.string().trim().min(1).max(200),
  })
  .strict();

export const jobEligibilityItemSchema = z
  .object({
    key: z.string().trim().min(1).max(120),
    value: z.string().trim().min(1).max(300),
  })
  .strict();

export const jobDetailSchema = z
  .object({
    title: z.string().trim().min(2).max(200),
    banner: z.string().trim().url().max(500).optional().default(""),
    description: z.string().trim().min(10).max(5000),
    author: z.string().trim().min(1).max(120),
    applyLink: z.string().trim().url().max(500),
    categories: z.array(jobCategoryItemSchema).max(20).optional().default([]),
    overview: z.array(jobOverviewItemSchema).max(20).optional().default([]),
    responsibilities: z.array(z.string().trim().min(1).max(500)).max(50).optional().default([]),
    technicalSkills: z.array(z.string().trim().min(1).max(200)).max(50).optional().default([]),
    professionalSkills: z.array(z.string().trim().min(1).max(200)).max(50).optional().default([]),
    eligibility: z.array(jobEligibilityItemSchema).max(30).optional().default([]),
    benefits: z.array(z.string().trim().min(1).max(500)).max(30).optional().default([]),
    careerGrowth: z.array(z.string().trim().min(1).max(200)).max(20).optional().default([]),
    preparationTips: z.array(z.string().trim().min(1).max(500)).max(30).optional().default([]),
    aboutCompany: z.string().trim().max(3000).optional().default(""),
    tags: z.array(z.string().trim().min(1).max(60)).max(30).optional().default([]),
  })
  .strict();

export const createJobSchema = jobDetailSchema;

export const jobListQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    search: z.string().trim().max(120).optional(),
    type: z.string().trim().max(60).optional(),
  })
  .strict();

export const jobIdParamSchema = z
  .object({
    id: z.string().trim().uuid("Invalid job identifier"),
  })
  .strict();

export type JobDetail = z.infer<typeof jobDetailSchema>;
export type CreateJobInput = z.infer<typeof createJobSchema>;
export type JobListQuery = z.infer<typeof jobListQuerySchema>;

export interface JobListItemDto {
  id: string;
  title: string;
  banner: string;
  description: string;
  author: string;
  date: string;
  categories: string[];
  location: string[];
  jobType: string[];
}

export interface JobDetailDto {
  id: string;
  created_date: string;
  job_detail: JobDetail;
}

