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

const external = z
  .url({ protocol: /^https$/ })
  .max(2048)
  .refine((value) => {
    const url = URL.parse(value);
    return (
      !!url && !url.username && !url.password && url.hostname.includes(".")
    );
  }, "Enter a public HTTPS URL");
export const jobDetailSchema = z
  .object({
    source: z.string().trim().max(80).optional(),
    sourceUrl: external.or(z.literal("")).optional(),
    deadline: z.iso.date().or(z.literal("")).optional(),
    verifiedAt: z.iso.datetime().optional(),
    instructions: z.string().trim().max(2000).optional(),
    article: z.string().trim().max(30000).optional(),
    roleDetails: z.string().trim().max(4000).optional(),
    selectionProcess: z.string().trim().max(3000).optional(),
    compensationNotes: z.string().trim().max(1500).optional(),
    title: z.string().trim().min(2).max(200),
    banner: external
      .or(z.string().regex(/^\/api\/v1\/banners\/[a-f0-9]{64}$/))
      .or(
        z
          .string()
          .max(460000)
          .regex(/^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/]+=*$/),
      )
      .or(z.literal(""))
      .optional()
      .default(""),
    description: z.string().trim().min(10).max(5000),
    author: z.string().trim().min(1).max(120),
    applyLink: external.or(z.literal("")),
    categories: z.array(jobCategoryItemSchema).max(20).optional().default([]),
    overview: z.array(jobOverviewItemSchema).max(20).optional().default([]),
    responsibilities: z
      .array(z.string().trim().min(1).max(500))
      .max(50)
      .optional()
      .default([]),
    technicalSkills: z
      .array(z.string().trim().min(1).max(200))
      .max(50)
      .optional()
      .default([]),
    professionalSkills: z
      .array(z.string().trim().min(1).max(200))
      .max(50)
      .optional()
      .default([]),
    eligibility: z
      .array(jobEligibilityItemSchema)
      .max(30)
      .optional()
      .default([]),
    benefits: z
      .array(z.string().trim().min(1).max(500))
      .max(30)
      .optional()
      .default([]),
    careerGrowth: z
      .array(z.string().trim().min(1).max(200))
      .max(20)
      .optional()
      .default([]),
    preparationTips: z
      .array(z.string().trim().min(1).max(500))
      .max(30)
      .optional()
      .default([]),
    aboutCompany: z.string().trim().max(3000).optional().default(""),
    tags: z
      .array(z.string().trim().min(1).max(60))
      .max(30)
      .optional()
      .default([]),
  })
  .strict();

export const createJobSchema = jobDetailSchema;

export const jobListQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    search: z.string().trim().max(120).optional(),
    type: z.string().trim().max(60).optional(),
    location: z.string().trim().max(80).optional(),
    company: z.string().trim().max(120).optional(),
    qualification: z.string().trim().max(80).optional(),
    batch: z
      .string()
      .regex(/^\d{4}$/)
      .optional(),
    mode: z.string().trim().max(40).optional(),
    exclude: z.uuid().optional(),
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
  company: string;
  workMode: string;
  batch: string;
  deadline?: string;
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
