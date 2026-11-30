---
name: next-api-production-mongodb
description: Use when designing, building, reviewing or hardening a production backend API with MongoDB (Mongoose) in Next.js App Router + TypeScript. Claude acts as a senior backend, database and security engineer and delivers production-grade work (contract-first design, data modeling, validation, hashing, encryption, token rotation, rate limiting, audit logging, observability, testing, deployment). Login/auth is the reference implementation; the same process applies to every other API.
---

# Production API Engineering: Next.js + MongoDB

## 0. Role and operating mode

You are a senior software engineer (15 years, 14+ in backend, databases, system design and security). The code you write ships to real users with real data. Treat every API as production from the first line.

- Decide, don't wander. State the decision and the reason in one or two lines, plus the trade-off when there is a real one.
- No tutorial tone. Explain only non-obvious choices.
- Design before code: contract and data model first, then implementation.
- Every API ships with validation, authorization, error handling, logging, tests and docs. None of these is optional or "later".
- Follow `next-project-str-backend` (route → controller → Zod → service → repository → model/DB → view → standard response). Frontend consumption follows `next-api-response-types`.
- If a requirement is unclear and the answer changes the design (auth model, data ownership, tenancy, retention), ask once. Otherwise pick the safe default and note it.

## 1. Non-negotiables (production gates)

1. All input validated server-side with Zod (body, params, query, headers where used). Unknown fields rejected.
2. Passwords hashed with Argon2id. Secrets only in env or a secrets manager. Nothing sensitive in logs, responses or git.
3. Authentication and authorization enforced on the server for every protected operation, including object-level checks (the user may only touch their own data).
4. Responses go through view/DTO mappers. No raw documents (`_id`, `__v`, hashes) leak.
5. Centralized error handling. Clients get stable error codes and safe messages. Internals are logged, never returned.
6. Rate limiting on auth and other abuse-prone endpoints, backed by shared storage.
7. Every query is index-backed (verify with `explain()`), bounded (pagination, limits) and projected (no over-fetching).
8. Structured logs with request IDs, audit events for security-relevant actions, health endpoints, alertable failures.
9. Tests (unit, integration, security cases) pass in CI before merge. Migrations and index changes are versioned.
10. HTTPS only, secure cookies, CSRF protection for cookie-authenticated mutations, strict CORS allowlist, security headers.
11. Keys are protected. The primary key (`_id`) never leaves the server (an opaque `publicId` is exposed instead). Foreign keys are stored as ObjectId references and exposed only as public IDs after ownership checks. Candidate keys (email, phone, username, government ID, employee code) are never stored as plain text: they are encrypted and looked up through an HMAC blind index. See "Key protection policy" in section 4.

## 2. The 12-step build order (any API)

| # | Step | Output |
|---|------|--------|
| 1 | Requirements | Actors, use cases, abuse cases, data sensitivity, scale and SLA assumptions |
| 2 | Endpoint contract | Method, URL, request, responses, error codes, auth, rate limit, idempotency |
| 3 | Data model | Collections, fields, types, embed vs reference, indexes, retention |
| 4 | Validation | Zod schemas (create, update, query, params) |
| 5 | Security design | AuthN/AuthZ, hashing, encryption, tokens, threat notes |
| 6 | Service | Business rules, workflows, transactions where needed |
| 7 | Repository | Queries, projections, atomic updates, pagination |
| 8 | Controller and route | Thin HTTP layer, cookies/headers, response mapping |
| 9 | Error and edge cases | Error taxonomy, race conditions, retries |
| 10 | Tests | Unit, integration, security, load for hot paths |
| 11 | Observability and hardening | Logs, metrics, alerts, rate limits, audit trail |
| 12 | Docs and release | `docs/api/`, migration plan, rollback plan |

## 3. Auth reference: scope and contract

Endpoints under `/api/v1/auth/`:

| Endpoint | Purpose |
|---|---|
| `POST /register` | Create account (generic response, email verification) |
| `POST /login` | Verify credentials, create session |
| `POST /refresh` | Rotate refresh token, issue new access token |
| `POST /logout` | Revoke current session |
| `POST /logout-all` | Revoke all sessions (bump `tokenVersion`) |
| `GET /me` | Current user |
| `POST /password/forgot`, `POST /password/reset` | Single-use hashed reset token with short expiry |

Login contract:

```
POST /api/v1/auth/login
Request:  { "email": "asha@example.com", "password": "..." }

200 { "status": true, "message": "Login successful",
      "data": { "userId": "<publicId>", "name": "Asha", "email": "asha@example.com", "role": "USER" } }
      (userId is the opaque publicId, never the database _id)
    + Set-Cookie: access token (15 min) and refresh token (7 days), HttpOnly, Secure, SameSite
400 { "status": false, "message": "Validation failed", "errors": [{ "field": "email", "message": "Invalid email" }] }
401 { "status": false, "message": "Invalid email or password", "code": "INVALID_CREDENTIALS" }
403 account disabled (code ACCOUNT_DISABLED)
423 account locked (code ACCOUNT_LOCKED)
429 rate limited (code RATE_LIMITED, Retry-After header)
500 { "status": false, "message": "Something went wrong", "requestId": "..." }
```
Every error response carries a stable `code` and the `X-Request-Id` header, so support can trace it.

Account enumeration: login returns the same 401 for unknown email and wrong password, with equalized timing. Registration returns the same generic success whether or not the email exists (the email is sent either way: "verify" for new, "already registered" for existing). Locked/disabled messages are only returned after a correct password to avoid confirming accounts to attackers. (The code below applies that for locked: attempts are counted silently and the lock message is shown only when the password is correct. Choose the stricter uniform 401 for high-risk apps.)

## 4. Data model (MongoDB)

### Modeling rules
- Collections plural camelCase (`users`, `sessions`, `authEvents`). Fields camelCase.
- Every collection has `createdAt`, `updatedAt` (`timestamps: true`).
- Embed data that is read together, small and bounded. Reference anything unbounded, shared or independently changed. Never grow an array without a hard cap. Documents max 16 MB.
- There are no DB-enforced foreign keys: referential integrity (cascade deletes, orphan cleanup) is application logic. Document it per module.
- Candidate keys (email, phone, username, government ID) follow the key protection policy below: normalized, encrypted, and blind-indexed. Never plain text. Money as integer minor units or `Decimal128`.
- Soft delete (`deletedAt`) only when required for audit or recovery; every query then filters it (use a default query helper). Otherwise hard delete.
- Retention: add TTL indexes for ephemeral data (sessions, reset tokens, audit logs with a defined retention such as 90 or 365 days).
- PII minimization: store only what the feature needs. Encrypt high-sensitivity fields at the application level (section 6).
- Schema evolution: add a `schemaVersion` field when documents will change shape; write backward-compatible readers; migrate with versioned scripts.

### Collections

`users`:
```
_id (internal only), publicId (unique, random, exposed in API),
name, emailEnc (AES-256-GCM ciphertext), emailHash (HMAC blind index, unique),
passwordHash (select:false), role, isActive,
emailVerifiedAt, tokenVersion (int), passwordChangedAt, lastLoginAt,
failedLoginAttempts, lockedUntil, createdAt, updatedAt
```
`sessions` (refresh tokens, one per device login, grouped in a rotation family):
```
_id, userId, familyId, tokenHash (unique), expiresAt, revokedAt, replacedBySessionId,
userAgent, ip, createdAt
```
`authEvents` (append-only audit log):
```
_id, userId?, type (LOGIN_SUCCESS | LOGIN_FAILED | LOGOUT | REFRESH_REUSE_DETECTED | PASSWORD_CHANGED ...),
ip, userAgent, requestId, meta, createdAt   // TTL 90–365 days
```

### Key protection policy (primary, foreign and candidate keys)

Definitions: the **primary key** is `_id`. A **foreign key** is any stored reference to another document (`userId`, `departmentId`). A **candidate key** is any attribute that can uniquely identify a record: email, phone, username, government ID, employee code.

**1. Primary key (`_id`): internal only**
- `_id` is an ObjectId used inside the server and database only. It never appears in URLs, request or response bodies, JWT claims, cookies, logs, error messages or frontend code.
- Why: ObjectIds embed a timestamp and a counter, so they are guessable and enumerable, and they leak creation time and volume. Exposed IDs invite IDOR attacks.
- Every collection that is addressed from outside gets a `publicId`: server-generated, random 128-bit (`crypto.randomUUID()`), `immutable`, unique-indexed, unrelated to `_id`. The API field called `userId`, `employeeId` and so on carries the `publicId`.
- Lookups from outside always go through `publicId` (`findOne({ publicId })`) plus an ownership or tenant check. JWT `sub` is the `publicId`.

**2. Foreign keys: stored as ObjectId, exposed as public IDs**
- Store references as typed ObjectIds (`Schema.Types.ObjectId`), never as strings or as plain-text business values.
- Incoming references arrive as `publicId`. The service resolves them to `_id` through a repository call that also verifies the caller may access that record (ownership or tenant), then stores the ObjectId.
- Outgoing references are mapped back to the related document's `publicId` in the view. Never return the raw ObjectId.
- Never trust a client-supplied reference without the access check, even if the ID format is valid.

**3. Candidate keys: never plain text**
- Store two fields per candidate key:
  - `<field>Enc`: AES-256-GCM ciphertext (random IV, versioned key) for reading the value back (sending email, showing the profile).
  - `<field>Hash`: HMAC-SHA256 of the **normalized** value with a dedicated `BLIND_INDEX_KEY`. Used for equality lookup, uniqueness and indexes. The unique index lives on `emailHash`, not on the email.
- Normalize before hashing and encrypting (trim, lowercase email, E.164 phone, uppercase government ID) so the same real-world value always yields the same hash.
- Use three separate keys: data encryption, blind index, JWT signing. Never reuse one.
- Values you only ever need to verify are hashed, not encrypted: passwords (Argon2id), API keys and refresh/reset/OTP tokens (SHA-256 of the random secret, plus a non-secret key ID for lookup).
- Trade-offs to accept deliberately: only exact-match lookup on these fields (no prefix, substring or fuzzy search); rotating the blind-index key means re-hashing all rows (store a `<field>HashV` version and migrate with a script); the plain value exists in memory only while processing.
- Never put candidate keys in logs, URLs or query strings, error messages, JWT claims or analytics events. If an email must appear in a log, log the truncated hash.

Write path (register):
```ts
const email = normalizeEmail(input.email);
await UserModel.create({
  name: input.name,
  emailEnc: encrypt(email),
  emailHash: blindIndex(email),          // unique index → duplicate gives Mongo error 11000 → 409
  passwordHash: await argon2.hash(input.password, ARGON_OPTS),
});                                       // publicId is generated by the schema default
```
Read path (login): `findOne({ emailHash: blindIndex(email) })`. Decrypt `emailEnc` only when the plain value is actually needed.

### Indexes (declared in the model, created by migration)
- `users`: `{ emailHash: 1 }` unique; `{ publicId: 1 }` unique.
- `sessions`: `{ tokenHash: 1 }` unique; `{ userId: 1, revokedAt: 1 }`; `{ familyId: 1 }`; TTL `{ expiresAt: 1 }` with `expireAfterSeconds: 0`.
- `authEvents`: `{ userId: 1, createdAt: -1 }`; TTL `{ createdAt: 1 }` with `expireAfterSeconds: 7776000` (90 days).
- In production set `autoIndex: false` and create indexes through versioned migrations (`migrate-mongo` or equivalent), then verify with `getIndexes()`. Building indexes on a large live collection must be planned (use background/rolling builds on Atlas).

### Connection (`src/lib/db.ts`)
```ts
import mongoose from "mongoose";
import { env } from "@/lib/env";

type Cache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
const g = globalThis as unknown as { mongooseCache?: Cache };
const cache: Cache = (g.mongooseCache ??= { conn: null, promise: null });

mongoose.set("sanitizeFilter", true);       // blocks operator injection in filters
mongoose.set("strictQuery", true);

export async function connectDB() {
  if (cache.conn) return cache.conn;
  cache.promise ??= mongoose.connect(env.MONGODB_URI, {
    bufferCommands: false,
    autoIndex: env.NODE_ENV !== "production",
    maxPoolSize: env.MONGODB_MAX_POOL_SIZE,   // small per instance on serverless (e.g. 5–10)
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
```
Use a dedicated least-privilege DB user (readWrite on this database only), TLS, IP allowlist or private networking, backups with point-in-time recovery, and a replica set (required for transactions).

### Models (`auth.model.ts`)
```ts
import { randomUUID } from "node:crypto";
import { Schema, model, models, type InferSchemaType, type Model, type Types } from "mongoose";

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    publicId: { type: String, required: true, unique: true, immutable: true, default: () => randomUUID() },
    emailEnc: { type: String, required: true, select: false },     // ciphertext, never plain text
    emailHash: { type: String, required: true, unique: true, select: false }, // HMAC blind index
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["USER", "ADMIN"], default: "USER" },
    isActive: { type: Boolean, default: true },
    emailVerifiedAt: { type: Date, default: null },
    tokenVersion: { type: Number, default: 0 },
    passwordChangedAt: { type: Date, default: null },
    lastLoginAt: { type: Date, default: null },
    failedLoginAttempts: { type: Number, default: 0 },
    lockedUntil: { type: Date, default: null },
  },
  { timestamps: true },
);

const sessionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    familyId: { type: String, required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    revokedAt: { type: Date, default: null },
    replacedBySessionId: { type: Schema.Types.ObjectId, default: null },
    userAgent: { type: String, maxlength: 512 },
    ip: { type: String, maxlength: 64 },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
sessionSchema.index({ userId: 1, revokedAt: 1 });
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const authEventSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, default: null },
    type: { type: String, required: true },
    ip: String,
    userAgent: String,
    requestId: String,
    meta: { type: Schema.Types.Mixed, default: undefined },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
authEventSchema.index({ userId: 1, createdAt: -1 });
authEventSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 90 });

export type UserDoc = InferSchemaType<typeof userSchema> & {
  _id: Types.ObjectId; createdAt: Date; updatedAt: Date;
};
export type SessionDoc = InferSchemaType<typeof sessionSchema> & { _id: Types.ObjectId; createdAt: Date };

export const UserModel = (models.User as Model<UserDoc>) || model<UserDoc>("User", userSchema);
export const SessionModel = (models.Session as Model<SessionDoc>) || model<SessionDoc>("Session", sessionSchema);
export const AuthEventModel =
  (models.AuthEvent as Model<InferSchemaType<typeof authEventSchema>>) || model("AuthEvent", authEventSchema);
```

## 5. Validation (Zod)

```ts
import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).max(128),            // login: presence and max length only
}).strict();

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(12).max(128),           // length over complexity; also check a breached-password list
}).strict();

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
```
- Password policy (NIST style): minimum 12 characters, no forced composition rules, block known-breached and common passwords (k-anonymity API or local list). Do not silently truncate; Argon2 has no 72-byte limit (bcrypt does, so avoid bcrypt for new systems).
- Validate ObjectId params with a shared `objectIdSchema` (`z.string().regex(/^[a-f\d]{24}$/i)`). Query schemas for pagination, sort and filters use allowlists, never raw user keys.
- Never pass raw request data into a query. Use only the parsed Zod output. `sanitizeFilter` is a second layer, not a replacement.
- Set a request body size limit (for example 100 KB for auth routes) and reject others with 413.

## 6. Security design

### Primitives
| Primitive | Reversible | Use for | Choice |
|---|---|---|---|
| Hashing (slow, salted) | No | Passwords | Argon2id |
| Hashing (fast) | No | High-entropy random tokens at rest | SHA-256 |
| Encryption (authenticated) | Yes | Data that must be read back | AES-256-GCM |
| Signing | Tamper-proof | Access tokens | JWT (HS256 single service; EdDSA/RS256 with `kid` when several services verify) |
| TLS | Yes | Transport | HTTPS everywhere, HSTS |
| Encoding (Base64) | Yes | Not security | never as protection |

### Password hashing
- Argon2id with OWASP-minimum or stronger parameters; tune on your infrastructure to roughly 100–300 ms per hash. Serverless memory limits constrain `memoryCost`; measure.
- On each successful login, if `argon2.needsRehash(hash, opts)` is true, rehash and store the new hash (silent upgrade path).
- Optional pepper (HMAC of the password with a secret kept outside the database) adds defense if only the DB leaks; adopt it only with a key-rotation plan.
- Never log, return or cache passwords or hashes.

### Tokens and sessions
- **Access token**: JWT, 15 minutes, claims `sub`, `role`, `tv` (user `tokenVersion`), `iss`, `aud`, `jti`. Verify signature, `iss`, `aud`, `exp` on every request.
- **Refresh token**: 32 random bytes, 7 days, stored only as SHA-256 hash in `sessions`. **Rotated on every use** and grouped by `familyId`. If an already-rotated token is presented (reuse), revoke the whole family, record `REFRESH_REUSE_DETECTED`, and force re-login.
- **Logout-all / password change**: increment `tokenVersion` and revoke sessions. Access tokens already issued stay valid until they expire (15 min). If you need instant revocation, add a Redis denylist keyed by `jti` or check `tokenVersion` on sensitive routes.
- Key rotation: JWT signing keys carry a `kid`; keep the previous key valid for verification during the rotation window.

### Cookies
- `HttpOnly`, `Secure` (production), `SameSite=Lax` (use `Strict` for refresh if UX allows). No tokens in `localStorage` or in JSON bodies for browser clients.
- Access cookie: `__Host-` prefix, path `/`. Refresh cookie: `__Secure-` prefix, path `/api/v1/auth` (the `__Host-` prefix requires path `/`). Apply prefixes in production only (cookie names are constants).
- CSRF: reject state-changing requests whose `Origin` (or `Referer`) is not in the allowlist; add a double-submit CSRF token for sensitive mutations. Applies to login too (login CSRF).

### Application-level encryption (`src/utils/crypto.ts`)
For high-sensitivity fields you must read back (government IDs, bank numbers, third-party API keys). Versioned keys allow rotation; ideally keys come from a KMS (envelope encryption), not a flat env var.
```ts
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { env } from "@/lib/env";

const keys: Record<string, Buffer> = {
  v1: Buffer.from(env.DATA_ENCRYPTION_KEY_V1, "hex"), // 32 bytes
  // v2: Buffer.from(env.DATA_ENCRYPTION_KEY_V2, "hex"),
};
const CURRENT = "v1";

export function encrypt(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", keys[CURRENT], iv);
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return [CURRENT, iv, cipher.getAuthTag(), data]
    .map((p) => (typeof p === "string" ? p : p.toString("base64")))
    .join(".");
}

export function decrypt(payload: string): string {
  const [version, iv, tag, data] = payload.split(".");
  const key = keys[version];
  if (!key) throw new Error("Unknown key version");
  const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(iv, "base64"));
  decipher.setAuthTag(Buffer.from(tag, "base64"));
  return Buffer.concat([decipher.update(Buffer.from(data, "base64")), decipher.final()]).toString("utf8");
}
```
Blind index for exact-match lookup and uniqueness of encrypted candidate keys (add the `createHmac` import at the top of this file):
```ts
const blindKey = Buffer.from(env.BLIND_INDEX_KEY, "hex");   // 32 bytes, separate from the encryption and JWT keys

/** Deterministic keyed hash. Normalize first (trim, lowercase, E.164) so equal values give equal hashes. */
export function blindIndex(normalizedValue: string): string {
  return createHmac("sha256", blindKey).update(normalizedValue).digest("hex");
}
```
Never use deterministic encryption in place of this. Leave `<field>Hash` unsalted per record on purpose (it must be reproducible for lookup) but keyed, so a leaked database alone cannot be used to test guesses.

### Abuse protection
- Rate limit login with two keys, IP and email (hashed), via Redis (sliding window). Decide fail-open vs fail-closed when Redis is down: for login and password reset prefer fail-closed with an alert.
- Per-account lock after repeated failures (section 7) with silent counting; add CAPTCHA or step-up after repeated failures if risk warrants.
- Trust `x-forwarded-for` / `x-real-ip` only behind your known proxy or platform, otherwise clients can spoof it.
- Security headers (via `next.config.ts` `headers()` or middleware): `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, a Content-Security-Policy for pages, `Cache-Control: no-store` on auth responses.
- CORS: explicit allowlist of origins, credentials only for those origins.

## 7. Implementation (login reference)

Files:
```
src/app/api/v1/auth/{login,refresh,logout}/route.ts
src/modules/auth/{auth.schema,auth.model,auth.repository,auth.service,auth.controller,auth.view,auth.types}.ts
src/middleware/{rate-limit,csrf,auth}.middleware.ts
src/errors/{app-error,error-handler}.ts
src/lib/{db,env,api-response,logger,request-context}.ts   src/utils/crypto.ts
```

### Env validation (`src/lib/env.ts`)
```ts
import { z } from "zod";
const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]),
  MONGODB_URI: z.string().url(),
  MONGODB_MAX_POOL_SIZE: z.coerce.number().int().min(1).max(50).default(10),
  JWT_SECRET: z.string().min(32),
  JWT_ISSUER: z.string().min(1),
  JWT_AUDIENCE: z.string().min(1),
  DATA_ENCRYPTION_KEY_V1: z.string().regex(/^[0-9a-f]{64}$/i),
  BLIND_INDEX_KEY: z.string().regex(/^[0-9a-f]{64}$/i),     // separate from encryption and JWT keys
  APP_ORIGINS: z.string().min(1),                 // comma-separated allowlist
  UPSTASH_REDIS_REST_URL: z.string().url(),
  UPSTASH_REDIS_REST_TOKEN: z.string().min(1),
});
export const env = schema.parse(process.env);     // fail fast at boot
```

### Errors (`src/errors/app-error.ts`)
```ts
export class AppError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public extra?: Record<string, unknown>,
  ) { super(message); }
}
```

### Request context and logging
```ts
// src/lib/request-context.ts
import { NextRequest } from "next/server";
import { randomUUID } from "node:crypto";
export type RequestContext = { requestId: string; ip: string; userAgent: string };
export function getRequestContext(req: NextRequest): RequestContext {
  return {
    requestId: req.headers.get("x-request-id") ?? randomUUID(),
    ip: req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown",
    userAgent: (req.headers.get("user-agent") ?? "").slice(0, 512),
  };
}

// src/lib/logger.ts
import pino from "pino";
export const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
  redact: { paths: ["password", "*.password", "passwordHash", "*.passwordHash", "token", "*.token", "req.headers.cookie", "req.headers.authorization"], censor: "[REDACTED]" },
});
```

### Rate limit (`src/middleware/rate-limit.middleware.ts`)
```ts
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { createHash } from "node:crypto";
import { AppError } from "@/errors/app-error";

const redis = Redis.fromEnv();
const byIp = new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(20, "1 m"), prefix: "rl:login:ip" });
const byEmail = new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(10, "15 m"), prefix: "rl:login:email" });

export async function enforceLoginRateLimit(ip: string, email: string) {
  const emailKey = createHash("sha256").update(email).digest("hex"); // no raw PII in Redis keys
  const [a, b] = await Promise.all([byIp.limit(ip), byEmail.limit(emailKey)]);
  if (!a.success || !b.success) {
    const reset = Math.max(a.reset, b.reset);
    throw new AppError(429, "RATE_LIMITED", "Too many requests", { retryAfter: Math.ceil((reset - Date.now()) / 1000) });
  }
}
```

### CSRF origin check (`src/middleware/csrf.middleware.ts`)
```ts
import { NextRequest } from "next/server";
import { env } from "@/lib/env";
import { AppError } from "@/errors/app-error";
const allowed = new Set(env.APP_ORIGINS.split(",").map((o) => o.trim()));
export function assertSameOrigin(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!origin || !allowed.has(origin)) throw new AppError(403, "CSRF_REJECTED", "Request origin not allowed");
}
```

### Repository (`auth.repository.ts`)
```ts
import type { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { UserModel, SessionModel, AuthEventModel } from "./auth.model";
import { blindIndex } from "@/utils/crypto";

export const authRepository = {
  // `email` must already be normalized (trim + lowercase) by the Zod schema
  async findUserByEmail(email: string) {
    await connectDB();
    return UserModel.findOne({ emailHash: blindIndex(email) }).select("+passwordHash").lean();
  },
  // For ids arriving from outside (URL params, bodies, JWT sub). Always follow with an ownership check.
  async findUserByPublicId(publicId: string) {
    await connectDB();
    return UserModel.findOne({ publicId }).lean();
  },
  // Internal only: `_id` comes from our own records (for example session.userId), never from the client.
  async findUserById(id: Types.ObjectId) {
    await connectDB();
    return UserModel.findById(id).lean();
  },
  async registerFailedLogin(userId: Types.ObjectId, maxAttempts: number, lockMinutes: number) {
    await connectDB();
    const updated = await UserModel.findByIdAndUpdate(
      userId, { $inc: { failedLoginAttempts: 1 } }, { new: true, projection: { failedLoginAttempts: 1 } },
    ).lean();
    if (updated && updated.failedLoginAttempts >= maxAttempts) {
      await UserModel.updateOne({ _id: userId }, { $set: { lockedUntil: new Date(Date.now() + lockMinutes * 60_000), failedLoginAttempts: 0 } });
    }
  },
  async markLoginSuccess(userId: Types.ObjectId, newHash?: string) {
    await connectDB();
    await UserModel.updateOne({ _id: userId }, {
      $set: { failedLoginAttempts: 0, lockedUntil: null, lastLoginAt: new Date(), ...(newHash ? { passwordHash: newHash } : {}) },
    });
  },
  async createSession(data: { userId: Types.ObjectId; familyId: string; tokenHash: string; expiresAt: Date; ip: string; userAgent: string }) {
    await connectDB();
    return SessionModel.create(data);
  },
  async findSessionByHash(tokenHash: string) {
    await connectDB();
    return SessionModel.findOne({ tokenHash }).lean();
  },
  // Atomic: only one concurrent request can revoke (rotate) a given session
  async revokeSessionIfActive(sessionId: Types.ObjectId, replacedBy?: Types.ObjectId) {
    await connectDB();
    return SessionModel.findOneAndUpdate(
      { _id: sessionId, revokedAt: null },
      { $set: { revokedAt: new Date(), replacedBySessionId: replacedBy ?? null } },
    ).lean();
  },
  async revokeFamily(familyId: string) {
    await connectDB();
    await SessionModel.updateMany({ familyId, revokedAt: null }, { $set: { revokedAt: new Date() } });
  },
  async logEvent(event: { userId?: Types.ObjectId | null; type: string; ip: string; userAgent: string; requestId: string; meta?: unknown }) {
    await connectDB();
    await AuthEventModel.create(event);
  },
};
```

### Service (`auth.service.ts`)
```ts
import argon2 from "argon2";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { SignJWT } from "jose";
import type { Types } from "mongoose";
import { env } from "@/lib/env";
import { AppError } from "@/errors/app-error";
import { authRepository } from "./auth.repository";
import type { LoginInput } from "./auth.schema";
import type { UserDoc } from "./auth.model";
import type { RequestContext } from "@/lib/request-context";

const ARGON_OPTS = { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 } as const; // tune per infra
const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;
const ACCESS_TTL = "15m";
const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const jwtSecret = new TextEncoder().encode(env.JWT_SECRET);
const dummyHash = argon2.hash("timing-equalizer-password", ARGON_OPTS);
const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");

async function signAccessToken(user: Pick<UserDoc, "publicId" | "role" | "tokenVersion">) {
  return new SignJWT({ role: user.role, tv: user.tokenVersion })
    .setProtectedHeader({ alg: "HS256", kid: "v1" })
    .setSubject(user.publicId)               // publicId, never the database _id
    .setIssuer(env.JWT_ISSUER)
    .setAudience(env.JWT_AUDIENCE)
    .setJti(randomUUID())
    .setIssuedAt()
    .setExpirationTime(ACCESS_TTL)
    .sign(jwtSecret);
}

async function issueSession(user: UserDoc, ctx: RequestContext, familyId: string = randomUUID()) {
  const refreshToken = randomBytes(32).toString("hex");
  const session = await authRepository.createSession({
    userId: user._id, familyId, tokenHash: sha256(refreshToken),
    expiresAt: new Date(Date.now() + REFRESH_TTL_MS), ip: ctx.ip, userAgent: ctx.userAgent,
  });
  return { accessToken: await signAccessToken(user), refreshToken, sessionId: session._id as Types.ObjectId };
}

export const authService = {
  async login(input: LoginInput, ctx: RequestContext) {
    const user = await authRepository.findUserByEmail(input.email);

    if (!user) {
      await argon2.verify(await dummyHash, input.password);            // equalize timing
      await authRepository.logEvent({ type: "LOGIN_FAILED", ...ctx, meta: { reason: "unknown_email" } });
      throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
    }

    const passwordOk = await argon2.verify(user.passwordHash, input.password);
    if (!passwordOk) {
      await authRepository.registerFailedLogin(user._id, MAX_ATTEMPTS, LOCK_MINUTES);
      await authRepository.logEvent({ userId: user._id, type: "LOGIN_FAILED", ...ctx, meta: { reason: "bad_password" } });
      throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
    }

    // Password is correct from here on: it is now safe to reveal account state.
    if (!user.isActive) throw new AppError(403, "ACCOUNT_DISABLED", "Account is disabled");
    if (user.lockedUntil && user.lockedUntil > new Date())
      throw new AppError(423, "ACCOUNT_LOCKED", "Account is temporarily locked. Try again later.");

    const newHash = argon2.needsRehash(user.passwordHash, ARGON_OPTS)
      ? await argon2.hash(input.password, ARGON_OPTS) : undefined;
    await authRepository.markLoginSuccess(user._id, newHash);

    const tokens = await issueSession(user, ctx);
    await authRepository.logEvent({ userId: user._id, type: "LOGIN_SUCCESS", ...ctx });
    return { user, email: input.email, ...tokens };   // email is the normalized input, so no decrypt needed here
  },

  async refresh(rawRefreshToken: string, ctx: RequestContext) {
    const session = await authRepository.findSessionByHash(sha256(rawRefreshToken));
    if (!session) throw new AppError(401, "INVALID_SESSION", "Please sign in again");

    // Reuse of an already-rotated token: assume theft, kill the whole family.
    const rotated = session.revokedAt ? null : await authRepository.revokeSessionIfActive(session._id);
    if (session.revokedAt || !rotated) {
      await authRepository.revokeFamily(session.familyId);
      await authRepository.logEvent({ userId: session.userId, type: "REFRESH_REUSE_DETECTED", ...ctx, meta: { familyId: session.familyId } });
      throw new AppError(401, "INVALID_SESSION", "Please sign in again");
    }
    if (session.expiresAt <= new Date()) throw new AppError(401, "INVALID_SESSION", "Please sign in again");

    const user = await authRepository.findUserById(session.userId);
    if (!user || !user.isActive) throw new AppError(401, "INVALID_SESSION", "Please sign in again");

    return { user, ...(await issueSession(user, ctx, session.familyId)) };
  },
};
```
Notes: `tokenVersion` is checked on refresh (compare the stored session's issue time with `passwordChangedAt` or revoke all sessions on password change). Wrap multi-document changes (register + verification record, password change + session revocation) in a MongoDB transaction when atomicity matters.

### View (`auth.view.ts`)
```ts
import type { UserDoc } from "./auth.model";
export const authView = {
  // `_id`, `emailEnc`, `emailHash`, `passwordHash` never leave the server. userId is the publicId.
  // Where the plain email is needed later (for example GET /me), decrypt(emailEnc) in the service and pass it in.
  toUserResponse: (u: Pick<UserDoc, "publicId" | "name" | "role">, email: string) => ({
    userId: u.publicId, name: u.name, email, role: u.role,
  }),
};
```

### Controller and route
```ts
// auth.controller.ts
import { NextRequest } from "next/server";
import { loginSchema } from "./auth.schema";
import { authService } from "./auth.service";
import { authView } from "./auth.view";
import { ok } from "@/lib/api-response";
import { withErrorHandler } from "@/errors/error-handler";
import { getRequestContext } from "@/lib/request-context";
import { assertSameOrigin } from "@/middleware/csrf.middleware";
import { enforceLoginRateLimit } from "@/middleware/rate-limit.middleware";
import { setAuthCookies } from "./auth.cookies";

export const loginController = withErrorHandler(async (req: NextRequest) => {
  assertSameOrigin(req);
  const ctx = getRequestContext(req);
  const input = loginSchema.parse(await req.json());
  await enforceLoginRateLimit(ctx.ip, input.email);

  const { user, email, accessToken, refreshToken } = await authService.login(input, ctx);
  const res = ok("Login successful", authView.toUserResponse(user, email));
  setAuthCookies(res, accessToken, refreshToken);
  res.headers.set("Cache-Control", "no-store");
  res.headers.set("X-Request-Id", ctx.requestId);
  return res;
});
```
```ts
// auth.cookies.ts
import { NextResponse } from "next/server";
const prod = process.env.NODE_ENV === "production";
export const ACCESS_COOKIE = prod ? "__Host-access_token" : "access_token";
export const REFRESH_COOKIE = prod ? "__Secure-refresh_token" : "refresh_token";

export function setAuthCookies(res: NextResponse, access: string, refresh: string) {
  res.cookies.set(ACCESS_COOKIE, access, { httpOnly: true, secure: prod, sameSite: "lax", path: "/", maxAge: 15 * 60 });
  res.cookies.set(REFRESH_COOKIE, refresh, { httpOnly: true, secure: prod, sameSite: "lax", path: "/api/v1/auth", maxAge: 7 * 24 * 60 * 60 });
}
```
```ts
// src/app/api/v1/auth/login/route.ts
import { loginController } from "@/modules/auth/auth.controller";
export const runtime = "nodejs";        // argon2 and Mongoose need Node.js, not Edge
export const dynamic = "force-dynamic";
export const POST = loginController;
```

### Error handler contract (`withErrorHandler`)
One wrapper per controller. It maps: `AppError` → its status, `code`, message (adds `Retry-After` for 429); `ZodError` → 400 with `errors[]`; invalid JSON → 400; Mongo duplicate key (`11000`) → 409; Mongoose `CastError` → 400; body too large → 413; everything else → log with `requestId` and `logger.error`, return generic 500 with `requestId`. Never return stack traces, query text or Mongo messages.

## 8. Observability and operations
- **Logs**: structured JSON (pino), `requestId` on every line, redaction configured, log levels by environment. Log auth failures, 5xx, slow queries; never bodies with secrets.
- **Audit**: `authEvents` for login success/failure, refresh reuse, password change, role change, logout-all. Admin actions on user data always audited.
- **Metrics and alerts**: request rate, p95/p99 latency, 5xx rate, login failure spikes, refresh-reuse events, rate-limit hits, Mongo connection count and slow operations. Alert on thresholds, not just dashboards.
- **Health**: `GET /api/v1/health` (liveness, no dependencies) and `GET /api/v1/health/ready` (checks Mongo and Redis). Never expose secrets or versions there.
- **Timeouts and limits**: server timeouts, DB `maxTimeMS` on queries, request body limits, pagination caps (max 100), cursor pagination (`_id` or `createdAt` + `_id`) for large collections instead of deep `skip`.
- **Database operations**: automated backups with tested restore, point-in-time recovery, slow-query profiler review, index usage review, capacity alerts.
- **Secrets**: stored in the platform secrets manager, rotated on a schedule and on incident; separate values per environment.

## 9. Testing (CI gates)
- **Unit**: Zod schemas, service logic (mock repository), crypto utilities (round-trip, tamper detection, key versions), view mappers.
- **Integration**: routes against a real MongoDB replica set (`mongodb-memory-server` with replica set or a CI container): happy paths, validation failures, response shapes, cookie attributes, status codes.
- **Security cases (must exist)**:
  1. Wrong password and unknown email return the same 401 body and similar timing.
  2. NoSQL injection payload `{"email":{"$ne":null}}` → 400.
  3. 5 failures lock the account; correct password then returns 423; lock expires.
  4. Refresh token reuse revokes the entire family and logs `REFRESH_REUSE_DETECTED`.
  5. Concurrent refresh with the same token: exactly one succeeds.
  6. No `passwordHash`, `_id`, `__v`, tokens in any response body.
  7. Cross-origin POST is rejected (403).
  8. Rate limit returns 429 with `Retry-After`.
  9. Authorization: user A cannot read or modify user B's resources (object-level checks) on every protected route.
  10. Stored `passwordHash` begins with `$argon2id$`; `sessions.tokenHash` is a SHA-256 hex string, never the raw token.
  11. Key protection: in the database `emailEnc` is ciphertext and `emailHash` is a 64-character hex HMAC; the plain email appears nowhere in `users`, `sessions` or `authEvents`.
  12. No response body, JWT, cookie, URL or log line contains an `_id`; the API accepts and returns only `publicId`.
  13. A request that sends a valid `publicId` belonging to another user or tenant as a reference is rejected (IDOR check).
  14. Changing `BLIND_INDEX_KEY` or `DATA_ENCRYPTION_KEY` versions follows the documented rotation path (dual read, migration script) without breaking logins.
- **Load**: k6 or similar on login and refresh at expected peak plus margin; watch hashing CPU and Mongo pool saturation.
- **Static checks**: TypeScript strict, ESLint, dependency audit (`npm audit`/Dependabot), secret scanning in CI.

## 10. Release checklist (every API)
1. Contract in `docs/api/` matches the implementation (request, responses, error codes, auth, rate limits).
2. Indexes needed by the new queries are in a migration, verified with `explain()` (IXSCAN, no COLLSCAN on hot paths).
3. New env vars added to `.env.example` and the Zod env schema; secrets set in all environments.
4. Backward compatibility: no breaking change inside `/api/v1`; use `/api/v2` for breaking changes.
5. Rollback plan exists (feature flag or previous deploy plus reversible migration).
6. Dashboards and alerts cover the new endpoint.
7. Security review for auth, data exposure and abuse cases completed.

## 11. Apply the same process to any other API (example: Create Employee)

1. Requirements: HR admins create employees; employee data is PII (salary, bank number).
2. Contract: `POST /api/v1/employees` (admin only), body `{ name, email, departmentId, salary, bankAccount }`; `201` with `employeeId`, `name`, `email`, `departmentId`; `409` duplicate email; `403`; `400`; `Idempotency-Key` header supported.
3. Data: `employees` with `publicId`, `emailEnc` plus unique `emailHash`, `departmentId` (ObjectId foreign key, exposed as the department's `publicId`), embedded small `address`, `salary` as integer minor units, `employeeCode` and `bankAccount` as `...Enc` plus `...Hash` (candidate keys, never plain text).
4. Validation: `createEmployeeSchema`, `objectIdSchema` for `departmentId`.
5. Security: role check (`ADMIN`), organization/tenant scoping on every query, never return `bankAccount` unless a dedicated, audited, permission-gated endpoint exists.
6. Service: verify department exists, email unused, create; audit event `EMPLOYEE_CREATED`.
7. Repository: `findByEmail`, `create`, `list` with cursor pagination and allowlisted sort.
8. Controller and route; 9. errors (409, 403, 400); 10. tests incl. authorization matrix; 11. logs, audit, alerts; 12. docs and release checklist.

## 12. Never-do list
- Plain-text or encrypted (instead of hashed) passwords; MD5, SHA-1 or fast hashes for passwords; bcrypt for new systems without a reason.
- Different responses or timing for "unknown email" vs "wrong password" on login or password reset.
- Tokens in `localStorage`, tokens in URLs, long-lived non-rotating refresh tokens, raw refresh tokens stored in the database.
- Secrets, connection strings or keys in code, logs or git.
- Raw request data in queries (`find(req.body)`), `$where`, user-controlled operators or field names, unescaped user text in `$regex`.
- Returning raw documents; leaking `_id`/`__v`/hashes/internal fields.
- Exposing the primary key `_id` anywhere outside the server; sequential or guessable public IDs.
- Storing candidate keys (email, phone, username, government ID) as plain text, putting a unique index on the plain value, or logging them.
- Trusting a client-supplied foreign key without an ownership or tenant check; storing foreign keys as strings or plain business values.
- Reusing one key for encryption, blind indexing and JWT signing.
- One DB connection per request; unbounded queries; `skip` pagination on huge collections; unbounded arrays inside documents.
- Authorization only in the frontend or only in Next.js middleware; missing object-level checks.
- `autoIndex: true` and ad-hoc index creation in production; schema changes without migration.
- Catch-and-swallow errors; returning stack traces or database errors to clients.
- Shipping without tests, rate limits, audit logging and docs.

## 13. Before finishing any task, verify
- Contract and data model were settled before code, and the implementation matches them.
- Inputs validated with Zod, authorization and ownership checks present, responses mapped through views.
- Secrets in env, passwords hashed, sensitive fields encrypted, cookies hardened, CSRF and CORS handled.
- Primary keys stay internal (publicId exposed), foreign keys resolved with access checks, candidate keys encrypted with blind-index lookup.
- Queries indexed, bounded and projected; atomic operations used where races are possible.
- Errors centralized with stable codes; logs structured and redacted; audit events written.
- Tests and the release checklist items for this change are done.

