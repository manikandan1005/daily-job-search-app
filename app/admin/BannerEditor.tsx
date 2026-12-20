"use client";
import { useEffect, useRef, useState } from "react";

function image(canvas: HTMLCanvasElement) {
  for (const quality of [0.93, 0.82, 0.68, 0.5]) {
    let output = canvas.toDataURL("image/webp", quality);
    if (output.startsWith("data:image/png"))
      output = canvas.toDataURL("image/jpeg", quality);
    if (output.length <= 460000) return output;
  }
  throw new Error("Try a smaller image.");
}
function canvas() {
  const c = document.createElement("canvas");
  c.width = 1200;
  c.height = 600;
  return c.getContext("2d")!;
}
function fit(
  ctx: CanvasRenderingContext2D,
  img: ImageBitmap,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const scale = Math.min(w / img.width, h / img.height);
  const width = img.width * scale,
    height = img.height * scale;
  ctx.drawImage(img, x + (w - width) / 2, y + (h - height) / 2, width, height);
}
function generate(form: HTMLFormElement, logo: ImageBitmap | null) {
  const ctx = canvas();
  const field = (key: string) =>
    (form.elements.namedItem(key) as HTMLInputElement)?.value.trim() || "";
  const company = field("fieldCompany") || "Company";
  const title = field("title") || "Job title";
  const bg = ctx.createLinearGradient(0, 0, 1100, 600);
  bg.addColorStop(0, "#9CAF88");
  bg.addColorStop(1, "#e7eddf");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1200, 600);
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#A7A7A780";
  for (let i = 0; i < 10; i++) {
    ctx.beginPath();
    ctx.arc(1180, 15, 105 + i * 26, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.roundRect(60, 50, 100, 100, 22);
  ctx.fill();
  if (logo) fit(ctx, logo, 68, 58, 84, 84);
  else {
    ctx.fillStyle = "#a74400";
    ctx.font = "bold 42px Arial";
    ctx.textAlign = "center";
    ctx.fillText(company.slice(0, 2).toUpperCase(), 110, 115, 90);
    ctx.textAlign = "left";
  }
  ctx.fillStyle = "#192017";
  ctx.font = "bold 38px Arial";
  ctx.fillText(company, 188, 114, 690);
  ctx.fillStyle = "#823800";
  ctx.font = "bold 31px Arial";
  ctx.fillText("DailyJobs", 988, 112);
  ctx.fillStyle = "#192017";
  let lines: string[] = [];
  for (let size = 72; size >= 40; size -= 4) {
    ctx.font = "bold " + size + "px Arial";
    lines = [""];
    for (const word of title.split(/\s+/)) {
      const last = lines.length - 1,
        next = (lines[last] + " " + word).trim();
      if (lines[last] && ctx.measureText(next).width > 1070) lines.push(word);
      else lines[last] = next;
    }
    if (lines.length <= 3 && lines.length * (size + 7) <= 240) break;
  }
  const step = Math.min(80, 235 / lines.length);
  lines.forEach((line, i) =>
    ctx.fillText(line, 60, 330 + (i - (lines.length - 1) / 2) * step, 1070),
  );
  ctx.fillStyle = "#CC5500";
  ctx.fillRect(60, 470, 1080, 4);
  ctx.fillStyle = "#192017";
  ctx.font = "bold 32px Arial";
  const batch = field("fieldBatch");
  const info = [field("fieldQualification"), batch && "Batch " + batch].filter(
    Boolean,
  );
  ctx.fillText(
    info.join("   /   ") || field("fieldJob Type") || "Career opportunity",
    60,
    546,
    1080,
  );
  return image(ctx.canvas);
}

export default function BannerEditor({
  initial,
  revision,
  onBusy,
}: {
  initial: string;
  revision: number;
  onBusy: (busy: boolean) => void;
}) {
  const [banner, set] = useState(initial);
  const [auto, automatic] = useState(!initial);
  const [previous, remember] = useState(initial);
  if (previous !== initial) {
    remember(initial);
    if (auto || banner === previous) {
      set(initial);
      automatic(!initial);
    }
  }
  const [error, fail] = useState("");
  const [busy, wait] = useState(false);
  const [hasLogo, markLogo] = useState(false);
  const logo = useRef<ImageBitmap | null>(null);
  const root = useRef<HTMLFieldSetElement>(null);
  useEffect(() => {
    const form = root.current?.form;
    if (!form || !auto) return;
    function refresh() {
      if (form) set(generate(form, logo.current));
    }
    function changed(e: Event) {
      if (
        e.target instanceof HTMLInputElement &&
        [
          "title",
          "fieldCompany",
          "fieldQualification",
          "fieldBatch",
          "fieldJob Type",
        ].includes(e.target.name)
      )
        refresh();
    }
    refresh();
    form.addEventListener("input", changed);
    return () => form.removeEventListener("input", changed);
  }, [auto, revision]);
  useEffect(() => () => logo.current?.close(), []);
  async function upload(file: File, isLogo: boolean) {
    wait(true);
    onBusy(true);
    fail("");
    try {
      if (
        file.size > 8 * 1024 * 1024 ||
        !["image/jpeg", "image/png", "image/webp"].includes(file.type)
      )
        throw new Error();
      const img = await createImageBitmap(file);
      if (isLogo) {
        logo.current?.close();
        logo.current = img;
        markLogo(true);
        set(generate(root.current!.form!, img));
        automatic(true);
      } else {
        const ctx = canvas();
        ctx.fillStyle = "#f4f6ef";
        ctx.fillRect(0, 0, 1200, 600);
        fit(ctx, img, 0, 0, 1200, 600);
        img.close();
        set(image(ctx.canvas));
        automatic(false);
      }
    } catch {
      fail(
        "Choose a valid PNG, JPEG or WebP up to 8 MB. The previous banner is unchanged.",
      );
    } finally {
      wait(false);
      onBusy(false);
    }
  }
  return (
    <fieldset
      ref={root}
      className="stack min-w-0"
      onPaste={(event) => {
        const file = event.clipboardData.files[0];
        if (!file || busy) return;
        event.preventDefault();
        void upload(file, false);
      }}
    >
      <legend className="font-bold mb-2">Job banner</legend>
      <div
        tabIndex={0}
        className="rounded-xl border border-dashed border-primary p-4 text-center focus:ring-2 focus:ring-primary"
      >
        Click here and paste an image with Ctrl+V or ⌘V
      </div>
      <input type="hidden" name="banner" value={banner} />
      <div className="row">
        <button
          type="button"
          disabled={busy}
          className={auto ? "cta" : ""}
          aria-pressed={auto}
          onClick={() => {
            automatic(true);
            fail("");
          }}
        >
          Auto-generate
        </button>
        <label className="chip cursor-pointer">
          Upload banner
          <input
            className="sr-only"
            type="file"
            disabled={busy}
            accept="image/jpeg,image/webp,image/png"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void upload(f, false);
              e.target.value = "";
            }}
          />
        </label>
        {initial && (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              automatic(false);
              set(initial);
              fail("");
            }}
          >
            Restore original
          </button>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            automatic(false);
            set("");
            fail("");
          }}
        >
          Remove
        </button>
      </div>
      {auto && (
        <label>
          Company logo (optional)
          <input
            type="file"
            disabled={busy}
            accept="image/jpeg,image/webp,image/png"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void upload(f, true);
              e.target.value = "";
            }}
          />
        </label>
      )}
      {auto && hasLogo && (
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            logo.current?.close();
            logo.current = null;
            markLogo(false);
            set(generate(root.current!.form!, null));
          }}
        >
          Use initials
        </button>
      )}
      <small>
        {busy
          ? "Preparing image…"
          : auto
            ? "Updates with the company, title, qualification and graduation batch."
            : "PNG, JPEG or WebP up to 8 MB. A 1200 × 600 image fits best."}
      </small>
      {error && <p role="alert">{error}</p>}
      {banner && (
        <img
          className="rounded-xl w-full max-w-2xl object-contain"
          alt="Job banner preview"
          src={banner}
          referrerPolicy="no-referrer"
        />
      )}
    </fieldset>
  );
}
