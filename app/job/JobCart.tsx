import Link from "next/link";
import type { JobListItemDto } from "@/features/jobs/types";
export default function JobCart({ prop: j }: { prop: JobListItemDto }) {
  return (
    <article className="box stack hover:border-primary">
      {j.banner && (
        <Link href={"/job-description/" + j.id} aria-label={"View " + j.title}>
          <img
            className="w-full aspect-[2/1] object-contain rounded-xl bg-surface"
            loading="lazy"
            alt=""
            referrerPolicy="no-referrer"
            src={j.banner}
          />
        </Link>
      )}
      <div className="row">
        <span className="stamp">
          {(j.company || j.title).slice(0, 2).toUpperCase()}
        </span>
        <b className="mr-auto">{j.company}</b>
        <small>
          {new Date(j.date).toLocaleDateString("en-IN", {
            dateStyle: "medium",
          })}
        </small>
      </div>
      <h2>
        <Link href={"/job-description/" + j.id}>{j.title}</Link>
      </h2>
      <div className="row">
        {[...j.location, j.workMode, ...j.jobType, j.batch, ...j.categories]
          .filter(Boolean)
          .map((v, i) => (
            <span key={i} className="chip">
              {v}
            </span>
          ))}
      </div>
      <p className="line-clamp-2">{j.description}</p>
      <div className="row">
        {j.deadline && <small>Apply by {j.deadline}</small>}
        <Link
          href={"/job-description/" + j.id}
          className="ml-auto font-bold text-primary"
        >
          View opening →
        </Link>
      </div>
    </article>
  );
}
