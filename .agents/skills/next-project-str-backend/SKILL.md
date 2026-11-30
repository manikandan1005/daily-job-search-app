---
name: next-project-str-backend
description: Use when creating, refactoring or maintaining Next.js App Router backend/API code (route handlers, modules, Zod validation, services, repositories, DTO views, auth, error handling). Enforces Modular MVC + Service + Repository architecture with TypeScript.
---

# Next.js Backend Project Structure (next-project-str-backend)

Always follow this architecture for Next.js backend/API work.
Pattern: Modular MVC + Service Layer + Repository Pattern + Zod Validation + DTO/View Mapping, on Next.js App Router with TypeScript (strict).

Do NOT create frontend component/section/constants structures inside the backend.

## 1. Directory structure

```
<project_name>/
├── src/
│   ├── app/api/v1/
│   │   ├── auth/{login,logout,refresh}/route.ts
│   │   ├── employees/route.ts
│   │   ├── employees/[id]/route.ts
│   │   └── health/route.ts
│   ├── modules/<module>/
│   │   ├── <module>.schema.ts
│   │   ├── <module>.controller.ts
│   │   ├── <module>.service.ts
│   │   ├── <module>.repository.ts
│   │   ├── <module>.model.ts
│   │   ├── <module>.view.ts
│   │   ├── <module>.types.ts
│   │   └── index.ts
│   ├── lib/          db.ts, env.ts, api-response.ts, pagination.ts, utils.ts
│   ├── middleware/   auth.middleware.ts, permission.middleware.ts, rate-limit.middleware.ts
│   ├── errors/       app-error.ts, error-handler.ts, error.types.ts
│   ├── constants/    api.ts, error-codes.ts, common.ts
│   ├── types/        api.ts, auth.ts, common.ts
│   └── utils/        logger.ts, crypto.ts, date.ts
├── tests/{unit,integration,fixtures}/
├── docs/api/
├── .agents/skills/next-project-str-backend/SKILL.md
├── .env.example
└── next.config.ts, package.json, tsconfig.json, README.md
```

Routes live at `src/app/api/v1/<module>/route.ts` and `src/app/api/v1/<module>/[id]/route.ts`.
Only create the files a module needs; do not add abstractions for trivial modules.

## 2. Request flow

Request → Route Handler → Controller → Zod validation → Service → Repository → Model/DB → View/DTO → Standardized response

## 3. Layer responsibilities

### Route handlers (`app/api/v1/`)
- Thin. Handle HTTP methods, read route params, delegate to the controller.
- No business logic, no DB queries, no Zod logic in route files.
- Always version under `/api/v1/`.

### Controllers
- Parse body, query and route params; validate with Zod schemas.
- Call services with validated input; return standardized responses.
- Pass errors to the centralized error handler.
- No DB queries, no complex business logic.

### Zod schemas
- Every externally supplied input is validated: body, params, query, pagination, search/filters, auth inputs, update payloads, env variables.
- Use `z.object`, `z.string().trim()`, `z.number`, `z.enum`, `z.coerce`; set length, range, format and required rules.
- Prefer `.safeParse()`; use `.parse()` only where thrown validation errors are handled.
- Reject unexpected fields when appropriate (`.strict()`).
- Separate create, update and query schemas.
- Derive types with `z.infer`; never duplicate them by hand. Never use `any` to bypass validation.

```ts
export const createEmployeeSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  department: z.string().trim().min(1),
  salary: z.number().positive(),
});
export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;
```

### Services
- Business rules, uniqueness/eligibility checks, calculations, workflows, transactions, coordination across repositories.
- Throw `AppError`s.
- Never return `NextResponse`, never touch request/response objects, no direct DB queries.

### Repositories
- All DB access: create, read, update, delete, search, filters, pagination.
- Reusable query logic. No HTTP concerns, no business rules.

### Models
- Mongoose: schema, indexes, constraints, defaults, hooks; guard against duplicate model registration in dev (`mongoose.models.X || mongoose.model(...)`).
- Prisma/SQL: structure lives in `schema.prisma` or migrations; do not force Mongoose-style models into Prisma.

### Views / DTOs
- Map entities to safe API shapes. Return only approved fields.
- Never expose password hashes, secrets, internal tokens or sensitive fields.
- Convert IDs and format dates consistently.
- Use real model/DTO types, never `any` in production code.

### Types
- Module-specific and DTO types; service/repository contracts only when useful.
- Prefer Zod-inferred types. No duplicate definitions.

## 4. Standard API responses

Success:
```json
{ "status": true, "message": "Employee created successfully", "data": { } }
```
Error:
```json
{ "status": false, "message": "Validation failed", "errors": [{ "field": "email", "message": "Invalid email" }] }
```
Paginated:
```json
{ "status": true, "message": "Employees fetched successfully",
  "data": { "items": [], "pagination": { "page": 1, "limit": 10, "total": 100, "totalPages": 10 } } }
```
- Use correct HTTP status codes and central response helpers (`lib/api-response.ts`).
- Never expose internal exceptions, DB errors or production stack traces.

## 5. Centralized error handling (`src/errors/`)
- `AppError` class with status codes: 400, 401, 403, 404, 409, 422 (if used), 429, 500.
- `error-handler.ts` converts AppError, ZodError, known DB errors and unexpected errors into standard responses; logs unexpected errors; hides sensitive details.
- Do not repeat large identical try/catch blocks in controllers; wrap with a shared handler.

## 6. Database (`src/lib/db.ts`)
- Reusable, cached connection that works with serverless execution; handle failures.
- Credentials only from env (`DATABASE_URL`, `MONGODB_URI`, `JWT_SECRET`, only those relevant). Never hardcode; never expose to client code.
- Validate env in `lib/env.ts` with Zod.

## 7. Middleware (`src/middleware/`)
- Authentication: validate token/session, never trust client-provided identity.
- Authorization: roles/permissions enforced server-side at the operation boundary, not by frontend alone and not by Next middleware alone.
- Rate limiting: protect sensitive endpoints; use shared storage (e.g. Redis) for multi-instance/serverless.

## 8. Pagination, search, filters
```ts
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
});
```
- Validate query params, set defaults, cap page size, return pagination metadata.
- Search and filter in the repository; never fetch all records to filter in memory.
- Index frequently searched fields.

## 9. Security checklist
- Zod-validate every input; never trust client validation.
- HttpOnly secure cookies for browser tokens where applicable; CSRF protection when cookie auth is used.
- Authorization on every protected operation.
- Prevent mass assignment (pick allowed fields explicitly).
- No sensitive fields in DTOs; never log passwords, tokens or personal data.
- Rate limiting; no unsafe dynamic query construction; least-privilege DB access.

## 10. Testing
```
tests/
├── unit/{services,schemas}/
├── integration/{api,repositories}/
└── fixtures/
```
- Unit: schemas, business rules, services (mock repositories).
- Integration: routes, DB operations, auth, authorization, validation failures, response shape.

## 11. Development rules
- TypeScript strict; avoid `any`.
- No giant controllers or service files; keep modules self-contained.
- No DB queries or business logic in routes or controllers.
- No duplicate schemas or response structures.
- Consistent naming (`<module>.<layer>.ts`); API versioning; separation of concerns.

## 12. New-module checklist
1. Create `modules/<module>/` with schema, controller, service, repository, model, view, types, index.
2. Create `app/api/v1/<module>/route.ts` (and `[id]/route.ts`) delegating to the controller.
3. Validate all inputs with Zod; map output through the view.
4. Add auth/permission middleware where needed.
5. Add unit and integration tests.

