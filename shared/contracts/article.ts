import { z } from "zod";

export const draftSchema = z
  .object({
    title: z.string().trim().min(2).max(200),
    description: z.string().trim().min(10).max(5000),
    article: z.string().trim().min(10).max(30000),
  })
  .strict();
export type ArticleDraft = z.infer<typeof draftSchema>;
