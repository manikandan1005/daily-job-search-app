---
name: next-api-response-types
description: FRONTEND ONLY. Use whenever the user shares an API endpoint and response, or whenever frontend code consumes an API response (services, hooks, components, forms). Does not apply to backend modules. Enforces exact-key usage from the provided response (no fallback key chains like a || b || c), one types.ts per feature holding the API interfaces, and no index.ts barrel files.
---

# API Response Handling and Feature Types

The user always provides the correct endpoint and the correct expected response with the exact keys. That response is the single source of truth. Do not guess, do not hedge, do not add compatibility code.

## 1. Use only the exact keys from the provided response

When the user shares a response, use exactly those keys, spelled exactly as given.

Example: the response contains `employerId`.

```ts
// CORRECT
const id = employer.employerId;

// WRONG: guessing alternative keys
const id = employer.employerId || employer.companyId || employer.id || employer.Id;
```

Rules:
- One field, one key. Never write fallback chains (`a || b || c`, `a ?? b ?? c`) to cover possible alternative names.
- Never normalize or "defensively" probe for other key spellings (`id`, `Id`, `ID`, `_id`) unless the user's response actually contains that key.
- Never rename keys in the data layer unless the user asks. Components read the same keys the API returns.
- Do not invent keys that are not in the response. If the UI needs a value the response does not contain, ask the user. Do not make up a key.
- Optional keys: use `?` in the type and handle absence of that same key only (for example `employee.phone ?? ""` for an optional `phone`). This is not a fallback to a different key.
- Keep the casing exactly as the API returns it (`employerId`, not `employer_id` or `EmployerId`), unless the user's response uses that casing.

## 2. If the response or endpoint is missing or unclear

- If the user asks for work that consumes an API but has not shared the endpoint or the response, ask for them. Do not guess keys.
- If the response seems to lack a key the UI needs, ask which key to use. Do not add a fallback chain to cover it.
- If something in the provided response looks inconsistent, mention it in one line and continue with the keys exactly as provided.

## 3. One types.ts per feature

Every feature has its own `types.ts` that holds the interfaces/types for that feature's API structure.

```
src/features/<feature>/
├── types.ts          # API request/response interfaces for this feature
├── services/ ...
├── components/ ...
└── hooks/ ...
```
(Use the project's existing feature folder layout; the rule is that each feature has exactly one `types.ts`.)

Rules:
- Declare the request payload, response data and list/pagination interfaces for the endpoint in that feature's `types.ts`, mirroring the provided response keys exactly.
- Put types where they belong: a feature's API types live in that feature's `types.ts`, not in a global `types/` folder, unless they are truly shared by multiple features.
- Name types by what they describe: `Employee`, `EmployeeListResponse`, `CreateEmployeePayload`.
- Use `interface` for object shapes from the API; use real types, never `any`.
- Do not duplicate the same interface in components, services or hooks. Import it from the feature's `types.ts`.

Example. Given the response:

```json
{
  "status": true,
  "message": "Employees fetched successfully",
  "data": {
    "items": [{ "employerId": "e1", "name": "Asha", "email": "asha@example.com" }],
    "pagination": { "page": 1, "limit": 10, "total": 1, "totalPages": 1 }
  }
}
```

`src/features/employees/types.ts`:
```ts
export interface Employee {
  employerId: string;
  name: string;
  email: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface EmployeeListResponse {
  status: boolean;
  message: string;
  data: {
    items: Employee[];
    pagination: Pagination;
  };
}
```

Usage:
```ts
import type { Employee, EmployeeListResponse } from "@/features/employees/types";
```

## 4. No index.ts files

- Do not create `index.ts` barrel files for features, modules or folders.
- Import directly from the real file path (`@/features/employees/types`, `@/features/employees/components/EmployeeCard`).
- Do not add re-export-only files.
- An `index.ts` is allowed only if the framework requires that exact filename (for example, a file the tooling expects). Otherwise do not create one.

## 5. Workflow when the user shares an endpoint and response

1. Read the response and note the exact keys and their types.
2. Create or update the feature's `types.ts` with interfaces that match those keys exactly.
3. Write the service/hook/component using only those keys, imported types and no fallbacks.
4. Confirm there is no `a || b` key-guessing code and no new `index.ts`.

## 6. Anti-patterns

```ts
// WRONG: key guessing
const name = user.fullName || user.name || user.userName;

// WRONG: types declared inline in a component and duplicated elsewhere
interface Props { employee: { employerId: string; name: string } }

// WRONG: barrel file
// src/features/employees/index.ts
export * from "./types";
export * from "./components/EmployeeCard";

// WRONG: any
const res: any = await api.get("/employees");
```

