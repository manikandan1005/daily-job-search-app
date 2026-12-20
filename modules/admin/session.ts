import "server-only";
import { cookies } from "next/headers";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { connectDB } from "@/lib/db";
import { AppError } from "@/errors/app-error";
import type { NextRequest } from "next/server";
const name = "dj_staff";
function digest(input: string) {
  return createHmac("sha256", process.env.ADMIN_KEY ?? "")
    .update(input)
    .digest();
}
async function sessions() {
  return (await connectDB()).connection.collection<{
    _id: string;
    expires: Date;
  }>("StaffSession");
}
export function sameOrigin(req: NextRequest) {
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    req.headers.get("origin") !==
      req.nextUrl.protocol + "//" + req.headers.get("host")
  )
    throw new AppError(403, "ORIGIN", "Use the admin website");
}
export async function login(key: string) {
  const expected = process.env.ADMIN_KEY;
  if (!expected || expected.length < 32)
    throw new AppError(503, "CONFIG", "Administrator access is not configured");
  const db = await connectDB();
  const limit = db.connection.collection<{
    _id: string;
    count: number;
    expires: Date;
  }>("LoginLimit");
  const attempt = await limit.findOneAndUpdate(
    { _id: String(Math.floor(Date.now() / 60000)) },
    { $inc: { count: 1 }, $set: { expires: new Date(Date.now() + 120000) } },
    { upsert: true, returnDocument: "after" },
  );
  if ((attempt?.count ?? 0) > 15)
    throw new AppError(429, "LIMIT", "Try again in one minute");
  if (!timingSafeEqual(digest(key), digest(expected)))
    throw new AppError(401, "LOGIN", "Incorrect admin key");
  const token = randomBytes(32).toString("hex");
  await (
    await sessions()
  ).insertOne({
    _id: digest(token).toString("hex"),
    expires: new Date(Date.now() + 28800000),
  });
  (await cookies()).set(name, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: 28800,
    path: "/",
  });
}
export async function staff(logout = false) {
  const jar = await cookies();
  const token = jar.get(name)?.value;
  if (!token || !process.env.ADMIN_KEY) return false;
  const store = await sessions();
  const _id = digest(token).toString("hex");
  if (logout) {
    await store.deleteOne({ _id });
    jar.delete(name);
    return false;
  }
  return !!(await store.findOne({ _id, expires: { $gt: new Date() } }));
}
