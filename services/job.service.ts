import { apiFetch } from "@/lib/fetcher";
import type {
  CreateJobInput,
  JobDetailDto,
  JobListData,
} from "@/features/jobs/types";

export interface GetJobsParams {
  page?: number;
  limit?: number;
  search?: string;
  type?: string;
}

export const jobService = {
  async getJobs(params?: GetJobsParams): Promise<JobListData> {
    const query = new URLSearchParams();
    if (params?.page) query.set("page", String(params.page));
    if (params?.limit) query.set("limit", String(params.limit));
    if (params?.search) query.set("search", params.search);
    if (params?.type) query.set("type", params.type);

    const qs = query.toString();
    const res = await apiFetch<JobListData>(qs ? `/jobs?${qs}` : "/jobs");
    return res.data;
  },

  async getJobById(id: string): Promise<JobDetailDto> {
    const res = await apiFetch<JobDetailDto>(`/jobs/${encodeURIComponent(id)}`);
    return res.data;
  },

  async createJob(payload: CreateJobInput): Promise<JobDetailDto> {
    const res = await apiFetch<JobDetailDto>("/jobs", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },
};

