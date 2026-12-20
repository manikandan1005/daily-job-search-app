import { Suspense } from "react";
import JobsFeedSection from "@/sections/jobs/JobsFeedSection";
import { JOBS_FEED_COPY } from "@/constants/jobs";

export default function JobPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-text-muted animate-pulse">
          {JOBS_FEED_COPY.loadingMessage}
        </div>
      }
    >
      <JobsFeedSection />
    </Suspense>
  );
}
