import "server-only";
import { z } from "zod";
import { trusted } from "mongoose";
import { jobDetailSchema } from "@/shared/contracts/job.contract";
import { JobModel, type JobDoc } from "@/modules/job/job.model";
import { jobView } from "@/modules/job/job.view";
import { indiaDate } from "@/modules/job/job.repository";
import { connectDB } from "@/lib/db";
import { AppError } from "@/errors/app-error";
import { storeBanner } from "./banner";
const status = z.enum(["published", "draft", "archived"]);
const id = z.uuid();
const command = z.discriminatedUnion("op", [
  z.object({
    op: z.literal("save"),
    id: id.optional(),
    detail: jobDetailSchema,
    status,
    checked: z.boolean(),
  }),
  z.object({
    op: z.literal("hide"),
    id,
    status: z.enum(["draft", "archived"]),
  }),
  z.object({
    op: z.literal("catalog"),
    kind: z.enum(["companies", "categories"]),
    value: z.string().trim().min(1).max(80),
    remove: z.boolean(),
  }),
]);
async function catalog() {
  return (await connectDB()).connection.collection<{
    _id: string;
    companies: string[];
    categories: string[];
  }>("EditorialCatalog");
}
export async function list(page: number) {
  const settings = await (await catalog()).findOne({ _id: "default" });
  const jobs = await JobModel.find()
    .sort({ created_date: -1, _id: -1 })
    .skip((page - 1) * 30)
    .limit(31)
    .lean<JobDoc[]>();
  return {
    companies: settings?.companies ?? [],
    categories: settings?.categories ?? [],
    more: jobs.length > 30,
    today: indiaDate(),
    items: jobs
      .slice(0, 30)
      .map((j) => ({
        ...jobView.toDetail(j),
        status: j.status ?? "published",
      })),
  };
}
export async function run(input: unknown) {
  const c = command.parse(input);
  if (c.op === "catalog") {
    const field = { [c.kind]: c.value };
    await (
      await catalog()
    ).updateOne(
      { _id: "default" },
      c.remove ? { $pull: field } : { $addToSet: field },
      { upsert: true },
    );
    return;
  }
  if (c.op === "hide") {
    await JobModel.updateOne(
      { publicId: c.id },
      { $set: { status: c.status } },
    );
    return;
  }
  const d = c.detail;
  if (c.status === "published") {
    if (
      !c.checked ||
      !d.applyLink ||
      !d.source ||
      !d.categories.length ||
      !d.overview.some((x) => x.label === "Company") ||
      (d.deadline && d.deadline < indiaDate())
    )
      throw new AppError(
        400,
        "CHECK",
        "Check the source, company, categories, link and deadline before publishing.",
      );
    const duplicate = await JobModel.findOne({
      "job_detail.applyLink": d.applyLink,
      $or: [{ status: "published" }, { status: trusted({ $exists: false }) }],
    }).lean<JobDoc>();
    if (duplicate && duplicate.publicId !== c.id)
      throw new AppError(
        409,
        "DUPLICATE",
        "An opening already uses this application link",
      );
  }
  d.verifiedAt = c.checked ? new Date().toISOString() : undefined;
  if (d.banner.startsWith("data:")) d.banner = await storeBanner(d.banner);
  const update = { job_detail: d, status: c.status };
  if (!c.id) {
    await JobModel.create(update);
    return;
  }
  const result = await JobModel.updateOne(
    { publicId: c.id },
    { $set: update },
    { runValidators: true },
  );
  if (!result.matchedCount)
    throw new AppError(404, "MISSING", "Job no longer exists");
}
