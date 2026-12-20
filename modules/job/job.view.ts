import "server-only";
import type { PaginationMeta } from "@/lib/api-response";
import type { JobDoc } from "@/modules/job/job.model";
import type {
  JobDetailDto,
  JobListItemDto,
} from "@/shared/contracts/job.contract";

export const jobView = {
  toListItem(job: JobDoc): JobListItemDto {
    const data = job.job_detail;
    const locationValue =
      data.overview?.find((item) => item.label === "Location")?.value ?? "";
    const workModeValue =
      data.overview?.find((item) => item.label === "Work Mode")?.value ?? "";

    return {
      id: job.publicId,
      company: data.overview.find((x) => x.label === "Company")?.value ?? "",
      workMode: workModeValue,
      batch: data.overview.find((x) => x.label === "Batch")?.value ?? "",
      deadline: data.deadline,
      title: data.title,
      banner: data.banner ?? "",
      description: data.description,
      author: data.author,
      date: new Date(job.created_date).toISOString(),
      categories: data.categories?.map((item) => item.label) ?? [],
      location: [locationValue],
      jobType: [data.overview.find((x) => x.label === "Job Type")?.value ?? ""],
    };
  },

  toDetail(job: JobDoc): JobDetailDto {
    return {
      id: job.publicId,
      created_date: new Date(job.created_date).toISOString(),
      job_detail: job.job_detail,
    };
  },

  toPaginatedList(
    items: JobDoc[],
    pagination: PaginationMeta,
  ): { items: JobListItemDto[]; pagination: PaginationMeta } {
    return {
      items: items.map((item) => jobView.toListItem(item)),
      pagination,
    };
  },
};
