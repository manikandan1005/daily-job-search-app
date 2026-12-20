"use client";

import { useRef, useEffect } from "react";

function bold(text: string) {
  return text
    .split("**")
    .map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
}

function cells(line: string) {
  return line
    .slice(1, -1)
    .split("|")
    .map((cell) => cell.trim());
}

export default function JobArticle({
  text,
  preview = false,
}: {
  text: string;
  preview?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLProgressElement>(null);
  useEffect(() => {
    if (preview) return;
    const article = root.current?.closest("article");
    const bar = progress.current;
    if (!article || !bar) return;
    function update() {
      if (!article || !bar) return;
      const rect = article.getBoundingClientRect();
      bar.value = Math.min(
        1,
        Math.max(0, -rect.top / Math.max(1, rect.height - innerHeight)),
      );
      bar.hidden = rect.top > 0 || rect.bottom <= 0;
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const observer = new ResizeObserver(update);
    observer.observe(article);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      observer.disconnect();
    };
  }, [preview]);
  const blocks = text
    .trim()
    .replace(/\r\n?/g, "\n")
    .split(/\n\s*\n|\n(?=#{2,3} )/)
    .filter(Boolean);
  const headings = blocks.flatMap((block, i) =>
    block.startsWith("## ")
      ? [{ i, label: block.split("\n")[0].slice(3) }]
      : [],
  );
  return (
    <div className="long-article stack" ref={root}>
      {!preview && (
        <progress
          ref={progress}
          hidden
          className="fixed top-0 left-0 z-50 h-1 w-full pointer-events-none"
          aria-label="Reading progress"
          max={1}
          value={0}
        />
      )}
      {!preview && headings.length > 1 && (
        <details open className="bg-primary-soft rounded-xl p-4">
          <summary className="cursor-pointer font-semibold">In this guide</summary>
          <ol className="list-decimal pl-6 mt-3 space-y-2">
            {headings.map(({ i, label }) => (
              <li key={i}>
                <a href={"#guide-" + i} className="text-primary">
                  {bold(label)}
                </a>
              </li>
            ))}
          </ol>
        </details>
      )}
      {blocks.map((block, i) => {
        const lines = block
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean);
        const first = lines[0] ?? "";
        if (/^#{2,3} /.test(first)) {
          const Heading = first.startsWith("### ") ? "h3" : "h2";
          return (
            <section key={i} id={preview ? undefined : "guide-" + i}>
              <Heading className="font-bold text-lg">
                {bold(first.replace(/^#{2,3} /, ""))}
              </Heading>
              {lines.length > 1 && (
                <p className="whitespace-pre-line">
                  {bold(lines.slice(1).join("\n"))}
                </p>
              )}
            </section>
          );
        }
        if (lines.every((l) => l.startsWith("- ")))
          return (
            <ul key={i} className="list-disc pl-6">
              {lines.map((l, n) => (
                <li key={n}>{bold(l.slice(2))}</li>
              ))}
            </ul>
          );
        if (
          lines.length > 1 &&
          lines.every((l) => l.startsWith("|") && l.endsWith("|"))
        ) {
          const rows = lines
            .map(cells)
            .filter((row) => !row.every((c) => /^:?-+:?$/.test(c)));
          return (
            <div key={i} className="overflow-x-auto">
              <table className="w-full text-left">
                <tbody>
                  {rows.map((row, n) => {
                    const Cell = n === 0 ? "th" : "td";
                    return (
                      <tr key={n} className={n === 0 ? "bg-primary-soft" : ""}>
                        {row.map((c, j) => (
                          <Cell key={j} className="border border-border p-3">
                            {bold(c)}
                          </Cell>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          );
        }
        return (
          <p key={i} className="whitespace-pre-line">
            {bold(block)}
          </p>
        );
      })}
    </div>
  );
}
