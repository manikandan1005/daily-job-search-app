import "server-only";
import sharp from "sharp";
import { createHash } from "node:crypto";
import { connectDB } from "@/lib/db";
import { AppError } from "@/errors/app-error";

export async function banners() {
  return (await connectDB()).connection.collection<{
    _id: string;
    webp: string;
  }>("JobBanner");
}
export async function storeBanner(input: string) {
  const bytes = Buffer.from(input.slice(input.indexOf(",") + 1), "base64");
  const jpg = bytes[0] === 255 && bytes[1] === 216;
  const webp =
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP";
  const invalid = new AppError(400, "BAD_IMAGE", "Choose a valid banner image");
  if (!jpg && !webp) throw invalid;
  const image = await sharp(bytes, {
    limitInputPixels: 2000000,
    failOn: "warning",
  })
    .resize(1200, 600, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 90 })
    .toBuffer()
    .catch(() => {
      throw invalid;
    });
  const _id = createHash("sha256").update(image).digest("hex");
  await (
    await banners()
  ).updateOne(
    { _id },
    { $setOnInsert: { webp: image.toString("base64") } },
    { upsert: true },
  );
  return "/api/v1/banners/" + _id;
}
