import "server-only";
import { promises as dns } from "node:dns";
import type { LookupFunction } from "node:net";
import mongoose from "mongoose";
import { getEnv } from "@/lib/env";

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const g = globalThis as unknown as { mongooseCache?: MongooseCache };
const cache: MongooseCache = (g.mongooseCache ??= {
  conn: null,
  promise: null,
});

mongoose.set("sanitizeFilter", true);
mongoose.set("strictQuery", true);

// Node's SRV resolver can miss the active Windows network's DNS server.
if (process.env.NODE_ENV === "development" && process.env.DEV_DNS_SERVER) {
  dns.setServers([process.env.DEV_DNS_SERVER]);
}

const lookup: LookupFunction = (host, options, callback) => {
  dns.resolve4(host).then(
    (ips) => {
      if (options.all)
        callback(
          null,
          ips.map((address) => ({ address, family: 4 })),
        );
      else callback(null, ips[0], 4);
    },
    (error) => callback(error, "", 4),
  );
};

export async function connectDB(): Promise<typeof mongoose> {
  if (cache.conn) return cache.conn;

  const env = getEnv();
  cache.promise ??= mongoose.connect(env.MONGODB_URI, {
    ...(env.NODE_ENV === "development" && process.env.DEV_DNS_SERVER
      ? { lookup }
      : {}),
    bufferCommands: false,
    autoIndex: env.NODE_ENV !== "production",
    maxPoolSize: env.MONGODB_MAX_POOL_SIZE,
    serverSelectionTimeoutMS: env.NODE_ENV === "development" ? 20_000 : 5_000,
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
