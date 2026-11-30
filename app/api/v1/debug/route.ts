export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // Step 1: basic response
    const step1 = "Response.json works";

    // Step 2: test env
    let step2 = "skipped";
    try {
      const { getEnv } = await import("@/lib/env");
      const env = getEnv();
      step2 = `NODE_ENV=${env.NODE_ENV}, MONGODB_URI=${env.MONGODB_URI ? "SET" : "MISSING"}`;
    } catch (e: unknown) {
      step2 = `FAILED: ${e instanceof Error ? e.message : String(e)}`;
    }

    // Step 3: test db connection
    let step3 = "skipped";
    try {
      const { connectDB } = await import("@/lib/db");
      await connectDB();
      step3 = "Connected to MongoDB";
    } catch (e: unknown) {
      step3 = `FAILED: ${e instanceof Error ? e.message : String(e)}`;
    }

    // Step 4: test Job model
    let step4 = "skipped";
    try {
      const { JobModel } = await import("@/modules/job/job.model");
      const count = await JobModel.countDocuments();
      step4 = `Job collection has ${count} documents`;
    } catch (e: unknown) {
      step4 = `FAILED: ${e instanceof Error ? e.message : String(e)}`;
    }

    return Response.json({
      step1,
      step2,
      step3,
      step4,
    });
  } catch (e: unknown) {
    return Response.json(
      { error: e instanceof Error ? e.message : String(e) },
      { status: 500 },
    );
  }
}

