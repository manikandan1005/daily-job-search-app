"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { jobService } from "@/services/job.service";
import type { JobListData } from "@/features/jobs/types";
import JobCart from "./JobCart";
const fields = [
  "search",
  "location",
  "company",
  "qualification",
  "batch",
  "mode",
  "type",
];
const tabs = [
  ["All jobs", "", ""],
  ["Freshers", "type", "fresher"],
  ["Internships", "type", "internship"],
  ["Experienced", "type", "experience"],
  ["Work from home", "mode", "remote"],
  ["Off-campus", "type", "off-campus"],
];
export default function JobList() {
  const params = useSearchParams();
  return <Results key={params.toString()} />;
}
function Results() {
  const params = useSearchParams();
  const q = new URLSearchParams();
  for (const key of fields) if (params.get(key)) q.set(key, params.get(key)!);
  const page = Math.max(1, Number.parseInt(params.get("page") ?? "1") || 1);
  q.set("page", String(page));
  const query = q.toString();
  const [result, set] = useState<JobListData>();
  const [error, err] = useState("");
  useEffect(() => {
    let active = true;
    jobService
      .getJobs({
        ...Object.fromEntries(new URLSearchParams(query)),
        page,
        limit: 10,
      })
      .then((d) => {
        if (active) set(d);
      })
      .catch(() => {
        if (active) err("Could not load jobs. Please retry.");
      });
    return () => {
      active = false;
    };
  }, [query, page]);
  function url(key: string, value: string) {
    const u = new URLSearchParams(query);
    if (key !== "page") {
      u.delete("page");
      u.delete("type");
      u.delete("mode");
    }
    if (key) u.set(key, value);
    return "/?" + u;
  }
  return (
    <div className="stack">
      <form key={query} className="hero stack" action="/">
        <small>INDIA / EARLY CAREERS</small>
        <h1>Find your next opportunity</h1>
        <div className="fields">
          <input
            type="search"
            name="search"
            aria-label="Search"
            placeholder="Role, company or skill"
            defaultValue={q.get("search") ?? ""}
          />
          <input
            placeholder="City or state"
            aria-label="Location"
            name="location"
            defaultValue={q.get("location") ?? ""}
          />
          <button className="cta">Search jobs</button>
        </div>
        <details open={fields.slice(2).some((k) => q.has(k))}>
          <summary>More filters</summary>
          <div className="fields mt-3">
            {fields.slice(2).map((k, i) => (
              <label key={k}>
                {
                  [
                    "Company",
                    "Qualification",
                    "Graduation year",
                    "Work mode",
                    "Category",
                  ][i]
                }
                <input
                  name={k}
                  pattern={k === "batch" ? "[0-9]{4}" : undefined}
                  placeholder={
                    ["Company name", "B.Tech", "2026", "Remote", "Internship"][
                      i
                    ]
                  }
                  defaultValue={q.get(k) ?? ""}
                />
              </label>
            ))}
          </div>
        </details>
      </form>
      <div className="row">
        {tabs.map(([title, k, v]) => (
          <Link
            key={title}
            className={
              (k ? q.get(k) === v : !q.has("type") && !q.has("mode"))
                ? "cta"
                : "chip"
            }
            href={url(k, v)}
          >
            {title}
          </Link>
        ))}
      </div>
      <div className="row">
        <h2 className="mr-auto">
          Latest openings {result && "· " + result.pagination.total}
        </h2>
        <Link href="/">Clear filters</Link>
      </div>
      {error ? (
        <p role="alert">
          {error} <a href={"?" + query}>Retry</a>
        </p>
      ) : !result ? (
        <p role="status">Loading openings…</p>
      ) : (
        <>
          {!result.items.length && (
            <div className="box">
              No openings match these filters.{" "}
              <Link className="text-primary" href="/">
                See all jobs
              </Link>
            </div>
          )}
          <div className="cards">
            {result.items.map((j) => (
              <JobCart prop={j} key={j.id} />
            ))}
          </div>
          <div className="row justify-center">
            {page > 1 && (
              <Link className="chip" href={url("page", String(page - 1))}>
                ← Previous
              </Link>
            )}
            Page {page} of {result.pagination.totalPages}
            {page < result.pagination.totalPages && (
              <Link className="cta" href={url("page", String(page + 1))}>
                Next →
              </Link>
            )}
          </div>
        </>
      )}
    </div>
  );
}
