"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import DiscoverMoreCard from "@/components/ui/DiscoverMoreCard";
import FollowUs from "@/components/ui/FollowUs";
import JobCard from "@/components/ui/JobCard";
import { JOBS_FEED_COPY } from "@/constants/jobs";
import type { JobListData } from "@/features/jobs/types";
import { jobService } from "@/services/job.service";

const FILTER_KEYS = [
  "search",
  "location",
  "company",
  "qualification",
  "batch",
  "mode",
  "type",
] as const;

function JobCardSkeleton() {
  return (
    <div className="py-5 tab:py-6 first:pt-0 border-b border-border flex flex-col tab:flex-row gap-4 tab:gap-6 animate-pulse">
      <div className="w-full tab:w-[230px] lap1:w-[250px] lap2:w-[270px] desk:w-[290px] aspect-[16/10] rounded-md bg-surface shrink-0" />
      <div className="flex-1 flex flex-col gap-3">
        <div className="flex gap-2">
          <div className="h-5 w-20 rounded-sm bg-surface" />
          <div className="h-5 w-24 rounded-sm bg-surface" />
        </div>
        <div className="h-6 w-3/4 rounded-sm bg-surface" />
        <div className="h-4 w-full rounded-sm bg-surface" />
        <div className="h-4 w-2/3 rounded-sm bg-surface" />
        <div className="h-4 w-40 rounded-sm bg-surface mt-1" />
      </div>
    </div>
  );
}

export default function JobsFeedSection() {
  const searchParams = useSearchParams();
  const key = searchParams.toString();

  return <JobsFeedContent key={key} />;
}

function JobsFeedContent() {
  const params = useSearchParams();
  const queryBuilder = new URLSearchParams();
  for (const key of FILTER_KEYS) {
    const val = params.get(key);
    if (val) queryBuilder.set(key, val);
  }
  const page = Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1);
  queryBuilder.set("page", String(page));
  const queryString = queryBuilder.toString();

  const [result, setResult] = useState<JobListData | null>(null);
  const [error, setError] = useState<string>("");

  const activeFilters = FILTER_KEYS.map((key) => ({
    key,
    value: params.get(key),
  })).filter((entry): entry is { key: (typeof FILTER_KEYS)[number]; value: string } =>
    Boolean(entry.value),
  );

  useEffect(() => {
    let active = true;

    jobService
      .getJobs({
        search: params.get("search") ?? undefined,
        location: params.get("location") ?? undefined,
        company: params.get("company") ?? undefined,
        qualification: params.get("qualification") ?? undefined,
        batch: params.get("batch") ?? undefined,
        mode: params.get("mode") ?? undefined,
        type: params.get("type") ?? undefined,
        page,
        limit: 10,
      })
      .then((data) => {
        if (active) setResult(data);
      })
      .catch(() => {
        if (active) setError(JOBS_FEED_COPY.errorMessage);
      });

    return () => {
      active = false;
    };
  }, [queryString, page, params]);

  function buildPageHref(targetPage: number): string {
    const next = new URLSearchParams(queryString);
    next.set("page", String(targetPage));
    return `/?${next.toString()}`;
  }

  return (
    <section className="w-full">
      <h1 className="sr-only">{JOBS_FEED_COPY.pageHeadingSrOnly}</h1>

      <div className="grid grid-cols-1 gap-8 lap1:grid-cols-[minmax(0,1fr)_310px] lap2:grid-cols-[minmax(0,1fr)_330px] desk:grid-cols-[minmax(0,1fr)_350px] items-start">
        {/* Main Job Feed Column */}
        <div className="min-w-0 flex flex-col">
          {/* Active Filter Bar (only visible when filters or search are active) */}
          {activeFilters.length > 0 && (
            <div className="mb-5 pb-4 border-b border-border flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                  {JOBS_FEED_COPY.filterResultPrefix}:
                </span>
                {activeFilters.map((filter) => (
                  <span
                    key={filter.key}
                    className="inline-flex items-center px-2.5 py-1 rounded-sm bg-primary-soft text-primary text-xs font-semibold"
                  >
                    {filter.key}: {filter.value}
                  </span>
                ))}
              </div>
              <Link
                href="/"
                className="min-h-9 inline-flex items-center text-[length:var(--fs-small)] font-semibold text-primary hover:text-primary-hover no-underline"
              >
                {JOBS_FEED_COPY.clearFiltersLabel}
              </Link>
            </div>
          )}

          {error ? (
            <div
              role="alert"
              className="rounded-lg border border-border bg-surface p-6 text-center flex flex-col items-center gap-3"
            >
              <p className="text-[length:var(--fs-body)] text-danger font-medium m-0">
                {error}
              </p>
              <a
                href={`/?${queryString}`}
                className="min-h-11 inline-flex items-center justify-center px-5 py-2 rounded-md bg-primary text-on-primary font-semibold text-sm no-underline hover:bg-primary-hover transition-colors"
              >
                {JOBS_FEED_COPY.retryLabel}
              </a>
            </div>
          ) : !result ? (
            <div role="status" aria-label={JOBS_FEED_COPY.loadingMessage}>
              {Array.from({ length: 4 }).map((_, index) => (
                <JobCardSkeleton key={index} />
              ))}
            </div>
          ) : result.items.length === 0 ? (
            <div className="rounded-lg border border-border bg-surface p-8 text-center flex flex-col items-center gap-3">
              <p className="text-[length:var(--fs-body)] text-text-secondary m-0">
                {JOBS_FEED_COPY.emptyTitle}
              </p>
              <Link
                href="/"
                className="min-h-11 inline-flex items-center justify-center px-5 py-2 rounded-md bg-primary text-on-primary font-semibold text-sm no-underline hover:bg-primary-hover transition-colors"
              >
                {JOBS_FEED_COPY.emptyResetLabel}
              </Link>
            </div>
          ) : (
            <>
              <div className="flex flex-col">
                {result.items.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>

              {/* Pagination */}
              {result.pagination.totalPages > 1 && (
                <nav
                  aria-label="Pagination"
                  className="mt-8 flex flex-wrap items-center justify-center gap-3"
                >
                  {page > 1 && (
                    <Link
                      href={buildPageHref(page - 1)}
                      className="min-h-11 inline-flex items-center px-4 py-2 rounded-md border border-border bg-surface-raised text-sm font-semibold text-text hover:bg-hover no-underline transition-colors"
                    >
                      ← {JOBS_FEED_COPY.previousLabel}
                    </Link>
                  )}

                  <span className="text-[length:var(--fs-small)] text-text-secondary font-medium tabular-nums px-2">
                    {JOBS_FEED_COPY.pageLabel} {page} {JOBS_FEED_COPY.ofLabel}{" "}
                    {result.pagination.totalPages}
                  </span>

                  {page < result.pagination.totalPages && (
                    <Link
                      href={buildPageHref(page + 1)}
                      className="min-h-11 inline-flex items-center px-4 py-2 rounded-md bg-primary text-on-primary text-sm font-semibold hover:bg-primary-hover no-underline transition-colors"
                    >
                      {JOBS_FEED_COPY.nextLabel} →
                    </Link>
                  )}
                </nav>
              )}
            </>
          )}
        </div>

        {/* Right Sidebar Column */}
        <aside className="flex flex-col gap-6 lap1:sticky lap1:top-24">
          <DiscoverMoreCard />
          <FollowUs />
        </aside>
      </div>
    </section>
  );
}
