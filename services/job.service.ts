import { apiFetch } from "@/lib/fetcher";
import type { JobDetailDto, JobListData } from "@/features/jobs/types";

export interface GetJobsParams {
  location?: string;
  company?: string;
  batch?: string;
  qualification?: string;
  mode?: string;
  exclude?: string;
  page?: number;
  limit?: number;
  search?: string;
  type?: string;
}

export const jobService = {
  async getJobs(params?: GetJobsParams): Promise<JobListData> {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params ?? {}))
      if (value) query.set(key, String(value));

    const qs = query.toString();
    const res = await apiFetch<JobListData>(qs ? `/jobs?${qs}` : "/jobs");
    return res.data;
  },

  async getJobById(id: string): Promise<JobDetailDto> {
    const res = await apiFetch<JobDetailDto>(`/jobs/${encodeURIComponent(id)}`);
    return res.data;
  },
};
