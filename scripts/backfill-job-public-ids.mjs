// Run before enabling the Job model's unique publicId index.
// node --env-file=.env.development --env-file=.env.development.local scripts/backfill-job-public-ids.mjs
import { randomUUID } from "node:crypto";
import { setServers } from "node:dns";
import mongoose from "mongoose";

if (process.env.DEV_DNS_SERVER) setServers([process.env.DEV_DNS_SERVER]);
const client = new mongoose.mongo.MongoClient(process.env.MONGODB_URI);
try {
  const db = client.db();
  if (db.databaseName !== "daily-job") throw new Error("Unexpected database");
  const jobs = db.collection("Job");
  const missing = { publicId: { $exists: false } };
  let updated = 0;
  for await (const { _id } of jobs.find(missing, { projection: { _id: 1 } })) {
    const result = await jobs.updateOne(
      { _id, ...missing },
      { $set: { publicId: randomUUID() } },
    );
    updated += result.modifiedCount;
  }
  console.log("Added job public IDs:", updated);
} finally {
  await client.close();
}
