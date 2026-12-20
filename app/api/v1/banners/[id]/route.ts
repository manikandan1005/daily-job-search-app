import { banners } from "@/modules/admin/banner";
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  if (!/^[a-f0-9]{64}$/.test(id)) return new Response(null, { status: 404 });
  const banner = await (await banners()).findOne({ _id: id });
  if (!banner) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(Buffer.from(banner.webp, "base64")), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
