import type {
  CreateJobInput,
  JobDetail,
  JobDetailDto,
  JobListItemDto,
} from "@/shared/contracts/job.contract";

export type { CreateJobInput, JobDetail, JobDetailDto, JobListItemDto };

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface JobListData {
  items: JobListItemDto[];
  pagination: Pagination;
}

export interface JobListResponse {
  status: boolean;
  message: string;
  data: JobListData;
}

export interface JobDetailResponse {
  status: boolean;
  message: string;
  data: JobDetailDto;
}

