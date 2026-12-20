"use client";

import React, { useEffect, useState } from "react";
import JobDescription from "../JobDescription";
import { jobService } from "@/services/job.service";
import type { JobDetailDto } from "@/features/jobs/types";

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = React.use(params);
  return <Opening key={id} id={id} />;
}

function Opening({ id }: { id: string }) {
  const [job, setJob] = useState<JobDetailDto | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    jobService
      .getJobById(id)
      .then((data) => {
        if (active) setJob(data);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load job");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-text-muted animate-pulse">Loading job details...</p>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-danger">{error ?? "Failed to load job. Please try again."}</p>
      </div>
    );
  }

  return <JobDescription job={job} />;
}
