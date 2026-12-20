"use client";
import { useState, useEffect } from "react";
import {
  dashboard,
  send,
  type Entry,
  type Dashboard,
} from "@/services/admin.service";
import { ApiClientError } from "@/lib/fetcher";
import JobDescription from "../job-description/JobDescription";
import BannerEditor from "./BannerEditor";
import JsonImport from "./JsonImport";
import ArticleEditor from "./ArticleEditor";
import type { JobDetail } from "@/features/jobs/types";
const overview = [
  "Company",
  "Role",
  "Experience",
  "Location",
  "Job Type",
  "Work Mode",
  "Job ID",
  "Salary",
  "Batch",
  "Qualification",
];
const sections = [
  "responsibilities",
  "technicalSkills",
  "professionalSkills",
  "benefits",
  "careerGrowth",
  "preparationTips",
  "tags",
] as const;
const lines = (s: string) =>
  s
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);
function explain(e: unknown) {
  return e instanceof ApiClientError && e.errors?.length
    ? e.errors.map((x) => x.field + " " + x.message).join(" · ")
    : e instanceof Error
      ? e.message
      : "Request failed";
}
export default function Admin() {
  const [data, set] = useState<Dashboard>();
  const [error, err] = useState("");
  const [busy, wait] = useState(false);
  const [page, go] = useState(1);
  const [edit, open] = useState<Entry | null>();
  const [preview, show] = useState<JobDetail>();
  const [jsonMode, setJsonMode] = useState(false);
  const [revision, setRevision] = useState(0);
  async function load(p: number) {
    try {
      set(await dashboard(p));
      go(p);
    } catch (e) {
      if (e instanceof ApiClientError && e.statusCode === 401) set(undefined);
      else err(explain(e));
    }
  }
  useEffect(() => {
    let active = true;
    dashboard(1)
      .then((result) => {
        if (active) set(result);
      })
      .catch((e) => {
        if (active && !(e instanceof ApiClientError && e.statusCode === 401))
          err(explain(e));
      });
    return () => {
      active = false;
    };
  }, []);
  async function submit(payload: { op: string; [key: string]: unknown }) {
    wait(true);
    err("");
    try {
      await send(payload);
      open(undefined);
      show(undefined);
      if (payload.op === "logout") set(undefined);
      else await load(payload.op === "save" ? 1 : page);
    } catch (e) {
      err(explain(e));
    } finally {
      wait(false);
    }
  }
  const alert = error && (
    <p role="alert" className="text-danger p-3">
      {error}
    </p>
  );
  if (!data)
    return (
      <form
        className="box stack mx-auto max-w-md"
        onSubmit={(e) => {
          e.preventDefault();
          void submit({
            op: "login",
            key: new FormData(e.currentTarget).get("key"),
          });
        }}
      >
        <h1>Staff sign in</h1>
        <label>
          Admin key
          <input
            required
            type="password"
            name="key"
            autoComplete="current-password"
          />
        </label>
        {alert}
        <button disabled={busy} className="cta">
          Sign in
        </button>
      </form>
    );
  if (edit !== undefined) {
    const d = edit?.job_detail;
    const fields = Array.from(
      new Set([...overview, ...(d?.overview.map((x) => x.label) ?? [])]),
    );
    return (
      <div className="stack">
        <h1>{edit?.id ? "Edit opening" : "New opening"}</h1>
        <form
          className="box stack"
          onSubmit={(e) => {
            e.preventDefault();
            if (jsonMode || busy) return;
            const form = new FormData(e.currentTarget);
            const get = (s: string) => String(form.get(s) ?? "").trim();
            const action = (
              e.nativeEvent as SubmitEvent
            ).submitter?.getAttribute("value");
            const detail: JobDetail = {
              title: get("title"),
              author: get("author"),
              banner: get("banner"),
              description: get("description"),
              applyLink: get("applyLink"),
              aboutCompany: get("aboutCompany"),
              source: get("source"),
              sourceUrl: get("sourceUrl"),
              deadline: get("deadline"),
              instructions: get("instructions"),
              article: get("article"),
              roleDetails: get("roleDetails"),
              selectionProcess: get("selectionProcess"),
              compensationNotes: get("compensationNotes"),
              categories: get("categories")
                .split(",")
                .map((label) => ({ label: label.trim() }))
                .filter((i) => i.label),
              overview: fields
                .map((label) => ({ label, value: get("field" + label) }))
                .filter((i) => i.value),
              eligibility: lines(get("eligibility")).map((s) => {
                const [key, ...rest] = s.split(":");
                return { key, value: rest.join(":").trim() };
              }),
              responsibilities: [],
              technicalSkills: [],
              professionalSkills: [],
              benefits: [],
              careerGrowth: [],
              preparationTips: [],
              tags: [],
            };
            for (const k of sections) detail[k] = lines(get(k));
            if (action === "preview") {
              show(detail);
              return;
            }
            void submit({
              op: "save",
              id: edit?.id || undefined,
              detail,
              status: action === "published" ? "published" : "draft",
              checked: form.has("checked"),
            });
          }}
        >
          {!edit?.id && (
            <JsonImport
              active={jsonMode}
              toggle={setJsonMode}
              busy={busy}
              onImport={(detail) => {
                open({
                  id: "",
                  status: "draft",
                  created_date: new Date().toISOString(),
                  job_detail: detail,
                });
                setRevision((n) => n + 1);
                setJsonMode(false);
                show(undefined);
                err("");
              }}
            />
          )}
          <fieldset
            key={"main" + revision}
            className="stack"
            hidden={jsonMode}
            disabled={jsonMode}
          >
            <label>
              Job title
              <input name="title" defaultValue={d?.title} required />
            </label>
            <label>
              Original summary
              <textarea
                name="description"
                defaultValue={d?.description}
                required
                minLength={10}
              />
            </label>
            <ArticleEditor initial={d?.article ?? ""} />
            <div className="fields">
              {fields.map((label) => (
                <label key={label}>
                  {label}
                  <input
                    list={label === "Company" ? "companies" : undefined}
                    name={"field" + label}
                    defaultValue={
                      d?.overview.find((x) => x.label === label)?.value
                    }
                  />
                </label>
              ))}
              <datalist id="companies">
                {data.companies.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </datalist>
              <label>
                Categories (comma separated)
                <input
                  name="categories"
                  list="categories"
                  defaultValue={d?.categories.map((c) => c.label).join(", ")}
                />
              </label>
              <datalist id="categories">
                {[
                  "Freshers",
                  "Internship",
                  "Experienced",
                  "Off-campus",
                  ...data.categories,
                ].map((v, i) => (
                  <option key={i}>{v}</option>
                ))}
              </datalist>
              <label>
                Source
                <input name="source" list="sources" defaultValue={d?.source} />
              </label>
              <datalist id="sources">
                {[
                  "LinkedIn",
                  "Naukri",
                  "Indeed",
                  "Official careers",
                  "Foundit",
                  "Internshala",
                ].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </datalist>
              {(["sourceUrl", "applyLink", "deadline", "author"] as const).map(
                (k, i) => (
                  <label key={k}>
                    {
                      [
                        "Source URL",
                        "Application URL",
                        "Last day (India)",
                        "Author",
                      ][i]
                    }
                    <input
                      name={k}
                      type={
                        k === "deadline"
                          ? "date"
                          : k === "author"
                            ? "text"
                            : "url"
                      }
                      defaultValue={
                        d?.[k] ?? (k === "author" ? "DailyJobs" : "")
                      }
                    />
                  </label>
                ),
              )}
            </div>
          </fieldset>
          <BannerEditor
            revision={revision}
            initial={d?.banner ?? ""}
            onBusy={wait}
          />
          <fieldset
            key={"more" + revision}
            className="stack"
            hidden={jsonMode}
            disabled={jsonMode}
          >
            <label>
              Eligibility (one criterion per line, e.g. Degree: B.Tech)
              <textarea
                name="eligibility"
                defaultValue={d?.eligibility
                  .map((x) => x.key + ": " + x.value)
                  .join("\n")}
              />
            </label>
            <label>
              About the role
              <textarea name="roleDetails" maxLength={4000} defaultValue={d?.roleDetails} placeholder="What will the candidate work on? Describe the team and typical tasks." />
            </label>
            <label>
              Selection process
              <textarea name="selectionProcess" maxLength={3000} defaultValue={d?.selectionProcess} placeholder="Include only confirmed assessments, interview stages and dates." />
            </label>
            <label>
              Salary or stipend details
              <textarea name="compensationNotes" maxLength={1500} defaultValue={d?.compensationNotes} placeholder="Include the currency, pay period and any conditions disclosed by the employer." />
            </label>
            <label>
              Application instructions
              <textarea name="instructions" defaultValue={d?.instructions} />
            </label>
            <label>
              About the company
              <textarea name="aboutCompany" defaultValue={d?.aboutCompany} />
            </label>
            <details>
              <summary>
                Skills, responsibilities, benefits and preparation
              </summary>
              <p>One item per line</p>
              <div className="fields">
                {sections.map((k) => (
                  <label key={k}>
                    {k.replace(/[A-Z]/g, (c) => " " + c.toLowerCase())}
                    <textarea name={k} defaultValue={d?.[k].join("\n")} />
                  </label>
                ))}
              </div>
            </details>
            <label>
              <input type="checkbox" name="checked" /> I checked the original
              listing and application link
            </label>
            {alert}
          </fieldset>
          <div className="row">
            <button
              type="button"
              onClick={() => {
                open(undefined);
                setJsonMode(false);
                show(undefined);
                err("");
              }}
            >
              Cancel
            </button>
            {!jsonMode && (
              <>
                <button disabled={busy} value="preview">
                  Preview
                </button>
                <button disabled={busy} value="draft">
                  Save as draft
                </button>
                <button className="cta" disabled={busy} value="published">
                  Publish
                </button>
              </>
            )}
          </div>
        </form>
        {!jsonMode && preview && (
          <JobDescription
            preview
            job={{
              id: "",
              created_date: new Date().toISOString(),
              job_detail: preview,
            }}
          />
        )}
      </div>
    );
  }
  return (
    <div className="stack">
      <div className="row">
        <h1 className="mr-auto">Publishing desk</h1>
        <button onClick={() => submit({ op: "logout" })}>Sign out</button>
        <button className="cta" onClick={() => open(null)}>
          + New opening
        </button>
      </div>
      {alert}
      <div className="fields">
        {(["companies", "categories"] as const).map((kind) => (
          <details key={kind} className="box">
            <summary>Manage {kind}</summary>
            <form
              className="row"
              onSubmit={(e) => {
                e.preventDefault();
                void submit({
                  op: "catalog",
                  kind,
                  value: new FormData(e.currentTarget).get("value"),
                  remove: false,
                });
                e.currentTarget.reset();
              }}
            >
              <input name="value" aria-label={"Add to " + kind} required />
              <button>Add</button>
            </form>
            {data[kind].map((value) => (
              <button
                key={value}
                onClick={() =>
                  submit({ op: "catalog", kind, value, remove: true })
                }
              >
                {value} ×
              </button>
            ))}
          </details>
        ))}
      </div>
      {data.items.map((j) => (
        <div key={j.id} className="box stack">
          <small>
            {j.status === "published" &&
            j.job_detail.deadline &&
            j.job_detail.deadline < data.today
              ? "expired"
              : j.status}{" "}
            · {j.job_detail.deadline || "No deadline"}
          </small>
          <strong>{j.job_detail.title}</strong>
          <div className="row">
            <button onClick={() => open(j)}>Edit</button>
            <button
              onClick={() =>
                open({
                  ...j,
                  id: "",
                  job_detail: {
                    ...j.job_detail,
                    applyLink: "",
                    deadline: "",
                    sourceUrl: "",
                  },
                })
              }
            >
              Duplicate as draft
            </button>
            {j.status === "published" && (
              <button
                onClick={() =>
                  submit({ op: "hide", id: j.id, status: "draft" })
                }
              >
                Unpublish
              </button>
            )}
            {j.status !== "archived" && (
              <button
                onClick={() => {
                  if (confirm("Archive this opening?"))
                    void submit({ op: "hide", id: j.id, status: "archived" });
                }}
              >
                Archive
              </button>
            )}
          </div>
        </div>
      ))}
      <div className="row">
        <button disabled={page === 1} onClick={() => load(page - 1)}>
          Previous
        </button>
        {page}
        <button disabled={!data.more} onClick={() => load(page + 1)}>
          Next
        </button>
      </div>
    </div>
  );
}
