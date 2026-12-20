"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { JobDetailDto, JobListItemDto } from "@/features/jobs/types";
import { jobService } from "@/services/job.service";
export default function JobDescription({
  job,
  preview = false,
}: {
  job: JobDetailDto;
  preview?: boolean;
}) {
  const d = job.job_detail;
  const [related, set] = useState<JobListItemDto[]>([]);
  const [shared, note] = useState("");
  const category = d.categories[0]?.label;
  useEffect(() => {
    if (preview) return;
    let active = true;
    jobService
      .getJobs({ type: category, exclude: job.id, limit: 4 })
      .then((r) => {
        if (active) set(r.items);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [category, job.id, preview]);
  let target: URL | undefined;
  try {
    const u = new URL(d.applyLink);
    if (u.protocol === "https:" && !u.username && !u.password) target = u;
  } catch {}
  const sections = [
    ["Responsibilities", d.responsibilities],
    ["Technical skills", d.technicalSkills],
    ["Professional skills", d.professionalSkills],
    ["Benefits", d.benefits],
    ["Career growth", d.careerGrowth],
    ["Interview preparation", d.preparationTips],
  ] as const;
  return (
    <div className="stack">
      {!preview && <Link href="/">← All openings</Link>}
      <div className="reading">
        <article className="box stack">
          <div className="row">
            {d.categories.map((c, i) => (
              <span className="chip" key={i}>
                {c.label}
              </span>
            ))}
          </div>
          <h1>{d.title}</h1>
          <small>
            By {d.author} ·{" "}
            {new Date(job.created_date).toLocaleDateString("en-IN", {
              dateStyle: "long",
            })}
          </small>
          {d.banner && (
            <img
              className="w-full rounded-xl max-h-80 object-contain"
              alt=""
              referrerPolicy="no-referrer"
              src={d.banner}
            />
          )}
          <p className="whitespace-pre-line">{d.description}</p>
          {d.overview.length > 0 && (
            <>
              <h2>Job overview</h2>
              <dl>
                {d.overview.map((x, i) => (
                  <div className="fact" key={i}>
                    <dt>{x.label}</dt>
                    <dd>{x.value}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
          {d.eligibility.length > 0 && (
            <>
              <h2>Who can apply?</h2>
              {d.eligibility.map((x, i) => (
                <p key={i}>
                  <strong>{x.key}</strong> · {x.value}
                </p>
              ))}
            </>
          )}
          {sections.map(
            ([heading, items]) =>
              items?.length > 0 && (
                <section key={heading}>
                  <h2>{heading}</h2>
                  <ul className="list-disc pl-6">
                    {items.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </section>
              ),
          )}
          {d.aboutCompany && (
            <>
              <h2>About the company</h2>
              <p>{d.aboutCompany}</p>
            </>
          )}
          <h2>How to apply</h2>
          <p className="whitespace-pre-line">
            {d.instructions ||
              "Review the eligibility criteria and complete your application on the external listing."}
          </p>
          <a className="cta text-center" href="#application">
            Application details
          </a>
        </article>
        <aside className="stack">
          <section id="application" className="box stack">
            <h2>Application</h2>
            {d.source && <p>Listed on {d.source}</p>}
            {d.verifiedAt && (
              <small>
                Checked {new Date(d.verifiedAt).toLocaleDateString("en-IN")}
              </small>
            )}
            <strong>
              {d.deadline
                ? "Apply by " + d.deadline + " IST"
                : "Deadline not listed"}
            </strong>
            {target ? (
              <a
                href={target.href}
                target="_blank"
                rel="noopener noreferrer"
                className="cta text-center"
              >
                Apply on {target.hostname} ↗
              </a>
            ) : (
              <p>
                Application link unavailable. Please check the employer’s
                careers page.
              </p>
            )}
            <small>
              Check the employer’s details before sharing personal information.
              Never pay to apply.
            </small>
            {!preview && (
              <>
                <div className="row">
                  <button
                    onClick={async () => {
                      try {
                        if (navigator.share)
                          await navigator.share({
                            title: d.title,
                            url: location.href,
                          });
                        else {
                          await navigator.clipboard.writeText(location.href);
                          note("Link copied");
                        }
                      } catch {
                        note("Share using your browser menu");
                      }
                    }}
                  >
                    Share
                  </button>
                  <button
                    onClick={() =>
                      window.open(
                        "https://wa.me/?text=" +
                          encodeURIComponent(d.title + " " + location.href),
                        "_blank",
                        "noopener,noreferrer",
                      )
                    }
                  >
                    WhatsApp
                  </button>
                </div>
                {shared}
              </>
            )}
          </section>
          {!!related.length && (
            <div className="box stack">
              <h2>Similar openings</h2>
              {related.map((j) => (
                <Link
                  className="text-primary"
                  key={j.id}
                  href={"/job-description/" + j.id}
                >
                  {j.title}
                </Link>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
