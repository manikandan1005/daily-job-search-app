"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { JobDetailDto, JobListItemDto } from "@/features/jobs/types";
import { jobService } from "@/services/job.service";
import ArticleAd from "./ArticleAd";
import JobArticle from "@/components/ui/JobArticle";
import DiscoverMoreCard from "@/components/ui/DiscoverMoreCard";
import FollowUs from "@/components/ui/FollowUs";
import { guides } from "./guides";
export default function JobDescription({
  job,
  preview = false,
}: {
  job: JobDetailDto;
  preview?: boolean;
}) {
  const d = job.job_detail;
  const guide = d.article?.trim() ? undefined : guides.get(job.id);
  const [intro, ...body] = guide?.split(/\n\n(?=## )/) ?? [];
  const article = guide ? body.join("\n\n") : d.article;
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
  const words = [
    intro,
    article,
    d.description,
    d.roleDetails,
    d.selectionProcess,
    d.compensationNotes,
    d.instructions,
    d.aboutCompany,
    ...d.overview.map((x) => x.value),
    ...d.eligibility.map((x) => x.value),
    ...sections.flatMap(([, items]) => items),
  ]
    .filter(Boolean)
    .join(" ")
    .trim()
    .split(/\s+/).length;
  const company = d.overview.find((x) => x.label === "Company")?.value;
  const skill = d.technicalSkills[0];
  const role = d.overview.find((x) => x.label === "Role")?.value || d.title;
  return (
    <div className="portal stack">
      {!preview && <Link href="/">← All openings</Link>}
      <div className="reading">
        <article className="box stack job-guide">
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
            {" · "}
            {Math.ceil(words / 200)} min read
          </small>
          <nav
            aria-label="Jump to section"
            className="row text-sm font-semibold text-primary"
          >
            {article && <a href="#article-guide">Full guide</a>}
            {d.overview.length > 0 && <a href="#overview">Overview</a>}
            {d.eligibility.length > 0 && <a href="#eligibility">Eligibility</a>}
            <a href="#prepare">Preparation</a>
            <a href="#application">Apply ↗</a>
          </nav>
          {d.banner && (
            <img
              className="w-full rounded-xl max-h-80 object-contain"
              alt=""
              referrerPolicy="no-referrer"
              src={d.banner}
            />
          )}
          <p className="whitespace-pre-line">{d.description}</p>
          {intro && (
            <>
              <strong className="text-primary">DailyJobs career guide · Practice example</strong>
              {intro.split("\n\n").map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </>
          )}
          {d.roleDetails && (
            <section>
              <h2>About the role</h2>
              <p className="whitespace-pre-line">{d.roleDetails}</p>
            </section>
          )}
          {d.overview.length > 0 && (
            <>
              <h2 id="overview">Job overview</h2>
              <table className="w-full table-fixed text-left [overflow-wrap:anywhere]">
                <thead className="bg-primary-soft">
                  <tr>
                    <th scope="col" className="w-2/5 border border-border p-3">Particulars</th>
                    <th scope="col" className="border border-border p-3">Details</th>
                  </tr>
                </thead>
                <tbody>
                {d.overview.map((x, i) => (
                  <tr key={i}>
                    <th scope="row" className="border border-border p-3">{x.label}</th>
                    <td className="border border-border p-3">{x.value}</td>
                  </tr>
                ))}
                </tbody>
              </table>
            </>
          )}
          {d.aboutCompany && (
            <>
              <h2>About {company || "the company"}</h2>
              <p className="whitespace-pre-line">{d.aboutCompany}</p>
            </>
          )}
          {d.eligibility.length > 0 && (
            <>
              <h2 id="eligibility">Who can apply?</h2>
              {d.eligibility.map((x, i) => (
                <p key={i}>
                  <strong>{x.key}</strong> · {x.value}
                </p>
              ))}
            </>
          )}
          {d.compensationNotes && (
            <section>
              <h2>Salary and stipend details</h2>
              <p className="whitespace-pre-line">{d.compensationNotes}</p>
            </section>
          )}
          {!preview && target && <ArticleAd key={job.id} />}
          {article && (
            <section id="article-guide">
              <JobArticle text={article} preview={preview} />
            </section>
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
          {d.selectionProcess && (
            <section>
              <h2>Selection process</h2>
              <p className="whitespace-pre-line">{d.selectionProcess}</p>
            </section>
          )}
          <section id="prepare" className="rounded-xl bg-primary-soft p-5">
            <h2>Before you apply</h2>
            <p className="my-3">
              Use this checklist to prepare for {company || "this opportunity"}.
            </p>
            {[
              "Match the role title and location against the original listing. Check whether the vacancy is still open.",
              "Compare your graduation year, degree and work experience with the employer’s requirements.",
              skill
                ? "Prepare a project example that demonstrates " +
                  skill +
                  ". Explain your contribution and the outcome."
                : "Choose a project that shows how you handled one of the responsibilities listed above.",
              "Save a copy of your résumé tailored to " +
                role +
                " and check that your portfolio links work.",
            ].map((text) => (
              <label className="flex items-start gap-3 py-2" key={text}>
                <input type="checkbox" className="mt-1 size-4 shrink-0" />
                {text}
              </label>
            ))}
          </section>
          <h2>How to apply</h2>
          <p className="whitespace-pre-line">
            {d.instructions ||
              "Review the eligibility criteria and complete your application on the external listing."}
          </p>
          {target && (
            <a
              className="cta text-center"
              href={target.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              Apply on {target.hostname} ↗
            </a>
          )}
          <section className="stack">
            <h2>Common questions</h2>
            <details>
              <summary>Where do I submit my application?</summary>
              <p>
                {target
                  ? "The application opens on " +
                    target.hostname +
                    ". Complete the form there and keep the confirmation email."
                  : "Check the company’s official careers page. The original link is unavailable."}
              </p>
            </details>
            <details>
              <summary>When does this opening close?</summary>
              <p>
                {d.deadline
                  ? "The listed deadline is " +
                    d.deadline +
                    ". Confirm the exact closing time on the original posting."
                  : "No closing date was supplied. Check the original posting before preparing your application."}
              </p>
            </details>
            <details>
              <summary>Can DailyJobs track my application?</summary>
              <p>
                Applications are handled externally. Check the employer’s portal
                or your email for updates.
              </p>
            </details>
          </section>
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
          {!preview && <FollowUs />}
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
          {!preview && <DiscoverMoreCard />}
        </aside>
      </div>
    </div>
  );
}
