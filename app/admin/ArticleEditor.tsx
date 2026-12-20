"use client";
import { useRef, useState } from "react";
import JobArticle from "@/components/ui/JobArticle";
import { generateArticle } from "@/services/admin.service";
import type { ArticleDraft } from "@/shared/contracts/article";

const tools = [
  ["Heading", "## Section title"],
  ["Subheading", "### Topic"],
  ["Bold", "**Important text**"],
  ["List", "- First point\n- Second point"],
  [
    "Table",
    "| Detail | Requirement |\n| --- | --- |\n| Degree | Enter qualification |",
  ],
];
export default function ArticleEditor({ initial }: { initial: string }) {
  const [body, setBody] = useState(initial);
  const [source, setSource] = useState("");
  const [draft, setDraft] = useState<ArticleDraft>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const editor = useRef<HTMLTextAreaElement>(null);
  const count = body.trim() ? body.trim().split(/\s+/).length : 0;

  function insert(label: string, example: string) {
    const field = editor.current!;
    const start = field.selectionStart,
      end = field.selectionEnd;
    const selected = body.slice(start, end);
    const addition =
      label === "Bold"
        ? "**" + (selected || "Important text") + "**"
        : "\n\n" + example + "\n\n";
    const result = body.slice(0, start) + addition + body.slice(end);
    if (result.length > 30000) return;
    setBody(result);
    field.focus();
    requestAnimationFrame(() =>
      field.setSelectionRange(start + addition.length, start + addition.length),
    );
  }
  async function generate() {
    setBusy(true);
    setError("");
    try {
      setDraft(await generateArticle(source));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Draft unavailable.");
    } finally {
      setBusy(false);
    }
  }
  function accept() {
    const form = editor.current?.form;
    if (!form || !draft) return;
    const title = form.elements.namedItem("title") as HTMLInputElement;
    const summary = form.elements.namedItem(
      "description",
    ) as HTMLTextAreaElement;
    if (
      (body || title.value || summary.value) &&
      !confirm(
        "Replace the current title, summary and article with this draft?",
      )
    )
      return;
    title.value = draft.title;
    title.dispatchEvent(new Event("input", { bubbles: true }));
    summary.value = draft.description;
    setBody(draft.article);
    const checked = form.elements.namedItem("checked") as HTMLInputElement;
    checked.checked = false;
    setDraft(undefined);
    editor.current?.focus();
  }
  return (
    <section className="stack border-y border-border py-5">
      <div className="row">
        <h2 className="mr-auto">Article editor</h2>
        <small>
          {count} words · {Math.ceil(count / 200)} min read
        </small>
      </div>
      <details className="rounded-xl bg-primary-soft p-4">
        <summary>Draft with AI from a job description</summary>
        <div className="stack mt-4">
          <small>
            Only the pasted text goes to OpenAI when you generate a draft.
            Remove private details first. API usage may incur charges.
          </small>
          <label>
            Original job description
            <textarea
              rows={6}
              disabled={busy}
              maxLength={20000}
              value={source}
              onChange={(e) => {
                setSource(e.target.value);
                setDraft(undefined);
                setError("");
              }}
              placeholder="Paste the employer’s job description (80–20,000 characters)"
            />
          </label>
          <button
            type="button"
            disabled={busy || source.trim().length < 80}
            onClick={generate}
          >
            {busy ? "Writing draft…" : "Generate draft"}
          </button>
          {error && <div role="alert">{error}</div>}
          {draft && (
            <div className="box stack">
              <strong>
                Review against the original listing before using this draft.
              </strong>
              <h2>{draft.title}</h2>
              <p>{draft.description}</p>
              <JobArticle text={draft.article} preview />
              <div className="row">
                <button
                  type="button"
                  disabled={busy}
                  className="cta"
                  onClick={accept}
                >
                  Use draft
                </button>
                <button type="button" onClick={() => setDraft(undefined)}>
                  Discard draft
                </button>
              </div>
            </div>
          )}
        </div>
      </details>
      <div className="row">
        {tools.map(([label, example]) => (
          <button
            type="button"
            key={label}
            onClick={() => insert(label, example)}
          >
            {label}
          </button>
        ))}
      </div>
      <label>
        Full article (optional)
        <textarea
          ref={editor}
          name="article"
          rows={10}
          maxLength={30000}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write your guide here. Separate paragraphs with a blank line. Use the toolbar to add formatting."
        />
      </label>
      <small>
        Keep the summary short for the job feed. Use this space for extra
        context. The overview and application link appear separately.
      </small>
      {body.trim() && (
        <details>
          <summary>Live article preview</summary>
          <div className="box mt-3">
            <JobArticle text={body} preview />
          </div>
        </details>
      )}
    </section>
  );
}
