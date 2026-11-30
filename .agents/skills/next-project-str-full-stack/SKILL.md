---
name: next-project-str-full-stack
description: Use when building or maintaining a Next.js App Router project where frontend and backend live in the same repository. Defines the combined structure, shared contracts, and end-to-end feature workflow, applying next-project-str-frontend and next-project-str-backend together while keeping their responsibilities separate.
---

# Next.js Full-Stack Project Structure (next-project-str-full-stack)

Use for Next.js apps with UI and API in one repo. This skill coordinates the two others:
- UI work follows `next-project-str-frontend`.
- API work follows `next-project-str-backend`.
Keep the two sides independent. Frontend never imports backend internals (repositories, models, services). Backend never imports UI components.

## 1. Combined directory structure

```
<project_name>/
├── src/
│   ├── app/
│   │   ├── (public)/ , (dashboard)/        # frontend pages
│   │   ├── api/v1/<module>/route.ts        # thin backend routes
│   │   ├── layout.tsx, loading.tsx, error.tsx, not-found.tsx
│   │
│   ├── components/ sections/ hooks/ services/   # FRONTEND (see frontend skill)
│   ├── constants/
│   │   ├── content/                        # frontend copy and static data
│   │   └── api.ts, error-codes.ts          # backend/shared constants
│   │
│   ├── modules/<module>/                   # BACKEND (see backend skill)
│   │   └── schema, controller, service, repository, model, view, types, index
│   ├── errors/ middleware/ lib/ utils/     # BACKEND infrastructure
│   │
│   └── shared/                             # ONLY code both sides may import
│       ├── contracts/<module>.contract.ts  # Zod schemas + inferred types for API payloads
│       └── types/
├── tests/{unit,integration,e2e,fixtures}/
├── docs/api/
├── .agents/skills/{next-project-str-frontend,next-project-str-backend,next-project-str-full-stack}/SKILL.md
└── .env.example, next.config.ts, package.json, tsconfig.json, README.md
```

If `lib/` or `types/` exists on both sides, keep frontend-only and backend-only files clearly separated or use the `shared/` folder.

## 2. Boundary rules
- The only bridge from UI to backend is HTTP: `services/` (client callers) → `/api/v1/...`. Server components may call module services directly only through a deliberate server-side function; never import repositories or models into UI code.
- Shared Zod schemas/types go in `shared/contracts/` and are imported by both the backend validation and frontend forms. Do not copy types by hand.
- Server-only code (db, env secrets, models) must not be imported by any `"use client"` file. Mark such files with `import "server-only"`.
- Only `NEXT_PUBLIC_*` variables may reach the browser.
- Frontend validation is UX; backend validation is the authority.

## 3. API contract
Responses always use the standard envelope:
```json
{ "status": true, "message": "...", "data": {} }
{ "status": false, "message": "...", "errors": [{ "field": "...", "message": "..." }] }
```
Frontend `services/` use one shared fetcher that parses this envelope, maps `errors[]` to form field errors and handles 401/403/429 consistently. Paginated lists use `data.items` and `data.pagination`.

## 4. Authentication across the stack
- Prefer HttpOnly, Secure, SameSite cookies set by the backend; the frontend never stores tokens in `localStorage`.
- Enforce authorization on the server at every protected operation. Frontend route guards and hidden buttons are UX only.
- Add CSRF protection when using cookie auth for state-changing requests.

## 5. Building a feature end to end
1. **Contract**: define request/response schemas in `shared/contracts/<module>.contract.ts`.
2. **Backend** (backend skill): schema → model → repository → service → view → controller → `app/api/v1/<module>/route.ts`; add middleware and tests.
3. **Frontend** (frontend skill): content in `constants/`, `services/<module>.ts` caller, hook if needed, components, sections, page.
4. **Wire up**: loading, empty, error and success states; field-level errors from the API.
5. **Verify**: unit tests (schemas, services), integration tests (routes, auth, validation failures), manual responsive and accessibility check.

## 6. Testing
- Unit: schemas, services, utilities, hooks.
- Integration: API routes with database, auth and authorization.
- E2E (optional, Playwright): critical user flows.

## 7. Deployment and config
- `.env.example` documents every variable; validate env with Zod at startup.
- Serverless-safe DB connection reuse; shared store for rate limiting.
- No secrets in the repo; separate env values per environment.
- Run lint, typecheck and tests before deploy.

## 8. Development rules
- TypeScript strict; avoid `any` on both sides.
- One source of truth per concern: contracts in `shared/`, copy in `constants/`, business rules in services.
- Do not mix frontend and backend structures; do not create unnecessary abstractions.
- Use API versioning (`/api/v1`); introduce `/api/v2` instead of breaking v1.

