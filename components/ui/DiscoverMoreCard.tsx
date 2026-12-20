import Link from "next/link";
import { DISCOVER_MORE } from "@/constants/jobs";

export default function DiscoverMoreCard() {
  return (
    <section
      aria-labelledby="discover-more-heading"
      className="rounded-md border border-border bg-surface-raised overflow-hidden shadow-sm"
    >
      <div className="bg-primary-soft px-5 py-3.5 border-b border-border">
        <h2
          id="discover-more-heading"
          className="text-base font-bold text-text m-0"
        >
          {DISCOVER_MORE.title}
        </h2>
      </div>

      <ul className="divide-y divide-border list-none p-0 m-0">
        {DISCOVER_MORE.items.map((item) => (
          <li key={item.label}>
            <Link
              href={item.href}
              className="min-h-12 px-5 py-3 flex items-center justify-between gap-3 text-[length:var(--fs-small)] font-medium text-text-secondary hover:text-primary hover:bg-hover transition-colors no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
            >
              <span>{item.label}</span>
              <svg
                className="w-4 h-4 text-text-muted shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
