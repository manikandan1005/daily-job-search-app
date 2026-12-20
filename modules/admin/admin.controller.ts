import { z } from "zod";
import { withErrorHandler } from "@/errors/error-handler";
import { AppError } from "@/errors/app-error";
import { ok } from "@/lib/api-response";
import { login, staff, sameOrigin } from "./session";
import { list, run } from "./admin.service";
import { draftArticle } from "./article.service";
async function guard() {
  if (!(await staff())) throw new AppError(401, "LOGIN", "Please sign in");
}
export const dashboard = withErrorHandler(async (req) => {
  await guard();
  const data = await list(
    z.coerce
      .number()
      .int()
      .min(1)
      .max(10000)
      .parse(req.nextUrl.searchParams.get("page") ?? 1),
  );
  const response = ok("Dashboard", data);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
});
export const action = withErrorHandler(async (req) => {
  sameOrigin(req);
  if (Number(req.headers.get("content-length")) > 700000)
    throw new AppError(413, "SIZE", "Request too large");
  const input = await req.json();
  if (input?.op === "login") await login(z.string().max(256).parse(input.key));
  else {
    await guard();
    if (input?.op === "article") {
      const source = z.string().trim().min(80).max(20000).parse(input.source);
      return ok("Draft for review", await draftArticle(source));
    }
    if (input?.op === "logout") await staff(true);
    else await run(input);
  }
  return ok("Done", {});
});
