import "server-only";
import mongoose from "mongoose";
import { getEnv } from "@/lib/env";

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const g = globalThis as unknown as { mongooseCache?: MongooseCache };
const cache: MongooseCache = (g.mongooseCache ??= { conn: null, promise: null });

mongoose.set("sanitizeFilter", true);
mongoose.set("strictQuery", true);

export async function connectDB(): Promise<typeof mongoose> {
  if (cache.conn) return cache.conn;

  const env = getEnv();
  cache.promise ??= mongoose.connect(env.MONGODB_URI, {
    bufferCommands: false,
    autoIndex: env.NODE_ENV !== "production",
    maxPoolSize: env.MONGODB_MAX_POOL_SIZE,
    serverSelectionTimeoutMS: 5_000,
    socketTimeoutMS: 20_000,
    retryWrites: true,
    w: "majority",
  });

  try {
    cache.conn = await cache.promise;
  } catch (error) {
    cache.promise = null;
    throw error;
  }

  return cache.conn;
}

