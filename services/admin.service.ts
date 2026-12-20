import { apiFetch } from "@/lib/fetcher";
import type { ArticleDraft } from "@/shared/contracts/article";

export async function generateArticle(source: string) {
  return (await apiFetch<ArticleDraft>("/admin", {
    method: "POST",
    body: JSON.stringify({op: "article", source}),
  })).data;
}
import type { JobDetailDto } from "@/features/jobs/types";
export type Entry = JobDetailDto & { status: string };
export type Dashboard = {
  items: Entry[];
  categories: string[];
  companies: string[];
  today: string;
  more: boolean;
};
export const dashboard = async (page: number) =>
  (await apiFetch<Dashboard>("/admin?page=" + page, { cache: "no-store" }))
    .data;
export const send = (payload: unknown) =>
  apiFetch("/admin", { method: "POST", body: JSON.stringify(payload) });
