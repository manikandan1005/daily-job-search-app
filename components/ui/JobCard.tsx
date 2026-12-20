import Image from "next/image";
import Link from "next/link";
import { JOBS_FEED_COPY } from "@/constants/jobs";
import type { JobListItemDto } from "@/features/jobs/types";

interface JobCardProps {
  job: JobListItemDto;
}

export default function JobCard({ job }: JobCardProps) {
  const detailHref = `/job-description/${job.id}`;
  const formattedDate = new Date(job.date).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const displayCategories =
    job.categories.length > 0
      ? job.categories
      : [JOBS_FEED_COPY.uncategorizedLabel];

  const primaryTag = job.workMode || job.location[0] || "";

  return (
    <article className="py-5 tab:py-6 first:pt-0 border-b border-border flex flex-col tab:flex-row tab:items-start gap-4 tab:gap-6">
      {/* Left Thumbnail / Company Poster */}
      <Link
        href={detailHref}
        aria-label={`${JOBS_FEED_COPY.viewJobPrefix} ${job.title}`}
        className="w-full tab:w-[230px] lap1:w-[250px] lap2:w-[270px] desk:w-[290px] shrink-0 block rounded-md border border-border bg-surface-raised overflow-hidden shadow-sm hover-lift no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        {job.banner ? (
          <div className="aspect-[16/10] w-full bg-surface-raised flex items-center justify-center p-2">
            <Image
              src={job.banner}
              alt={job.title}
              width={290}
              height={181}
              unoptimized
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          </div>
        ) : (
          <div className="aspect-[16/10] w-full bg-surface p-4 flex items-center justify-between gap-3">
            <div className="flex flex-col items-start justify-center min-w-0 flex-1">
              <span className="inline-flex items-center justify-center w-11 h-11 rounded-md bg-primary-soft text-primary font-heading font-extrabold text-base border border-border">
                {job.company ? job.company.slice(0, 2).toUpperCase() : "DJ"}
              </span>
              {job.company && (
                <span className="mt-2 text-xs font-bold text-text truncate max-w-full">
                  {job.company}
                </span>
              )}
            </div>
            <div className="flex flex-col items-start justify-between h-full flex-1 min-w-0">
              <span className="text-xs font-bold text-text line-clamp-3 leading-snug">
                {job.title}
              </span>
              <span className="mt-2 inline-flex items-center px-2.5 py-1 rounded-sm bg-badge-dark text-badge-dark-text text-[11px] font-semibold tracking-wide">
                {JOBS_FEED_COPY.applyNowBadge}
              </span>
            </div>
          </div>
        )}
      </Link>

      {/* Right Content */}
      <div className="flex-1 min-w-0 flex flex-col gap-2">
        {/* Category Badges */}
        <div className="flex flex-wrap items-center gap-1.5">
          {displayCategories.map((category) => (
            <span
              key={category}
              className="inline-flex items-center px-2.5 py-0.5 rounded-sm bg-badge-dark text-badge-dark-text text-[11px] font-semibold uppercase tracking-wider"
            >
              {category}
            </span>
          ))}
          {job.batch && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-sm bg-primary-soft text-primary text-[11px] font-semibold uppercase tracking-wider">
              {job.batch}
            </span>
          )}
        </div>

        {/* Title */}
        <h2 className="text-[length:var(--fs-h3)] leading-[var(--lh-h3)] font-bold text-text m-0">
          <Link
            href={detailHref}
            className="text-text hover:text-primary transition-colors no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
          >
            {job.title}
          </Link>
        </h2>

        {/* Description + Inline Topic Tag */}
        <div className="flex flex-col gap-1.5">
          <p className="text-[length:var(--fs-small)] leading-[var(--lh-small)] text-text-secondary line-clamp-2 m-0">
            {job.description}
          </p>
          {primaryTag && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-primary text-on-primary text-xs font-semibold">
                {primaryTag}
              </span>
              {job.company && (
                <span className="text-xs font-medium text-text-muted">
                  {job.company}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Author + Date Meta */}
        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs tab:text-[13px] text-text-muted">
          <span className="inline-flex items-center gap-1.5 font-medium text-text-secondary">
            <span
              className="w-2.5 h-2.5 rounded-full bg-success shrink-0"
              aria-hidden="true"
            />
            {job.author}
          </span>

          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <svg
              className="w-3.5 h-3.5 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <time dateTime={job.date}>{formattedDate}</time>
          </span>

          {job.deadline && (
            <span className="text-xs font-medium text-warning tabular-nums">
              {JOBS_FEED_COPY.deadlinePrefix} {job.deadline}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
