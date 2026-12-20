"use client";
import { useState } from "react";
import {
  jobDetailSchema,
  type JobDetail,
} from "@/shared/contracts/job.contract";

const sample = {
  title: "Graduate Software Engineer",
  description: "Join the engineering team to build and test web applications.",
  company: "Example Technologies",
  role: "Software Engineer",
  location: "Bengaluru",
  experience: "0–1 years",
  jobType: "Full-time",
  workMode: "Hybrid",
  salary: "Not disclosed",
  qualification: "B.Tech",
  batch: "2026, 2027",
  categories: ["Freshers", "Off-campus"],
  source: "Official careers",
  sourceUrl: "",
  applyLink: "",
  deadline: "",
  eligibility: [{ key: "Degree", value: "B.Tech in Computer Science" }],
  technicalSkills: ["JavaScript", "React"],
  responsibilities: ["Develop web features"],
  professionalSkills: [],
  benefits: [],
  careerGrowth: [],
  preparationTips: [],
  tags: [],
  aboutCompany: "",
  instructions: "",
  article: "## About the role\n\nDescribe the work here.\n\n## Preparation\n\n- Review the required skills",
  roleDetails: "",
  selectionProcess: "",
  compensationNotes: "",
  author: "DailyJobs",
};
const aliases: Record<string, string> = {
  company: "Company",
  role: "Role",
  experience: "Experience",
  location: "Location",
  jobType: "Job Type",
  workMode: "Work Mode",
  salary: "Salary",
  batch: "Batch",
  qualification: "Qualification",
  jobId: "Job ID",
};

function parse(raw: string): JobDetail {
  const obj = JSON.parse(raw);
  const input = obj?.data?.job_detail ?? obj?.job_detail ?? obj;
  if (!input || typeof input !== "object" || Array.isArray(input))
    throw Error("Paste one job object.");
  const data = { author: "DailyJobs", applyLink: "", overview: [], ...input };
  if (!Array.isArray(data.overview))
    throw Error("overview must be an array of label and value pairs.");
  for (const [key, label] of Object.entries(aliases)) {
    const value = data[key];
    delete data[key];
    if (value === undefined || value === "") continue;
    if (typeof value !== "string" && typeof value !== "number")
      throw Error(key + " must be text or a number.");
    if (
      data.overview.some((entry: { label: string }) => entry?.label === label)
    )
      throw Error("Provide " + label + " only once.");
    data.overview.push({ label, value: String(value) });
  }
  if (Array.isArray(data.categories))
    data.categories = data.categories.map((c: unknown) =>
      typeof c === "string" ? { label: c } : c,
    );
  const result = jobDetailSchema.safeParse(data);
  if (!result.success)
    throw Error(
      result.error.issues
        .map((i) => (i.path.join(".") || "Job") + " — " + i.message)
        .join("\n"),
    );
  const labels = result.data.overview.map((x) => x.label);
  if (new Set(labels).size !== labels.length)
    throw Error("Each overview label must be unique.");
  return result.data;
}

export default function JsonImport({
  active,
  toggle,
  busy,
  onImport,
}: {
  active: boolean;
  toggle: (value: boolean) => void;
  busy: boolean;
  onImport: (detail: JobDetail) => void;
}) {
  const [raw, setRaw] = useState("");
  const [error, setError] = useState("");
  function apply(form: HTMLFormElement) {
    try {
      const detail = parse(raw);
      const changed = Array.from(
        form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
          "fieldset input:not([type=hidden]):not([type=file]),fieldset textarea",
        ),
      ).some((x) => x instanceof HTMLInputElement && x.type === "checkbox"
        ? x.checked !== x.defaultChecked : x.value !== x.defaultValue);
      if (
        changed &&
        !confirm("Replace the manually entered job details with this JSON?")
      )
        return;
      onImport(detail);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Check the JSON format.");
    }
  }
  return (
    <>
      <div className="row">
        <button
          type="button"
          aria-pressed={!active}
          className={!active ? "cta" : ""}
          onClick={() => toggle(false)}
        >
          Manual entry
        </button>
        <button
          type="button"
          aria-pressed={active}
          className={active ? "cta" : ""}
          onClick={() => toggle(true)}
        >
          Paste JSON
        </button>
      </div>
      {active && (
        <>
          <p>
            Paste one job or choose a JSON file. Add your image below, then
            review the filled form before saving.
          </p>
          <div className="row">
            <button
              type="button"
              onClick={() => {
                if (!raw || confirm("Replace this JSON with the example?")) {
                  setRaw(JSON.stringify(sample, null, 2));
                  setError("");
                }
              }}
            >
              Load example
            </button>
            <label className="chip cursor-pointer">
              Choose JSON file
              <input
                type="file"
                accept=".json,application/json"
                className="sr-only"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  if (file.size > 700000)
                    return setError("Choose a JSON file under 700 KB.");
                  try {
                    setRaw(await file.text());
                    setError("");
                  } catch {
                    setError("Could not read the file.");
                  }
                }}
              />
            </label>
          </div>
          <label>
            Job JSON
            <textarea
              className="font-mono text-sm"
              rows={12}
              spellCheck={false}
              value={raw}
              placeholder='{"title": "...", "description": "..."}'
              onChange={(e) => {
                setRaw(e.target.value);
                setError("");
              }}
            />
          </label>
          {error && (
            <p role="alert" className="whitespace-pre-wrap">
              {error}
            </p>
          )}
          <button
            type="button"
            className="cta"
            disabled={busy || !raw.trim()}
            onClick={(e) => apply(e.currentTarget.form!)}
          >
            Fill form from JSON
          </button>
        </>
      )}
    </>
  );
}
