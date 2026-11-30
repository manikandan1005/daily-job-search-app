"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import JobCart from "./JobCart";
import { jobService } from "@/services/job.service";
import type { JobListItemDto } from "@/features/jobs/types";

export default function JobList() {
  const searchParams = useSearchParams();
  const type = searchParams.get("type") ?? undefined;
  const search = searchParams.get("search") ?? undefined;

  const [jobs, setJobs] = useState<JobListItemDto[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    jobService
      .getJobs({ type, search })
      .then((data) => {
        if (active) setJobs(data.items);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load jobs");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [type, search]);

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-40 p-4 text-danger">
        {error}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 min-h-120 p-3 w-full">
      {loading
        ? Array.from({ length: 5 }).map((_, i) => <JobCart key={i} prop={null} />)
        : jobs.map((item) => <JobCart key={item.id} prop={item} />)}
    </div>
  );
}
