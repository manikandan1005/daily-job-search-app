---
trigger: always_on
---

# Next.js Project Rules (Frontend + Backend + Full-Stack)

Always apply these rules on every task. Full detail lives in the skills:
`next-project-str-frontend`, `next-project-str-backend`, `next-project-str-full-stack`.

How to use:
- UI/page/component work → apply Section A.
- API/database/auth work → apply Section B.
- Always apply Section C when the repo contains both UI and API.
- Always apply Section D (global rules) to everything.

---

## A. Frontend rules

1. Structure: `app/` pages (thin) → `sections/<page>/` (one section per file) → `components/{ui,common,layout}` → `constants/` for all copy and static data.
2. Never hardcode user-visible text or static lists in components or sections. Put them in typed files under `constants/`.
3. Pages only compose sections and set metadata. No large inline JSX.
4. Server Components by default. Add `"use client"` only when required, as deep in the tree as possible.
5. No DB access, repositories, services or business rules in frontend code. Client calls go through `services/` to `/api/v1/...` using the shared fetcher.
6. One styling system per project. Mobile-first. Check mobile, tablet and desktop. Use design tokens, no magic values.
7. Use `next/image`, `next/link`, `next/font`. Always set `alt` text.
8. Semantic HTML, one `h1` per page, labelled inputs, visible focus, keyboard accessible, sufficient contrast.
9. Client-side form validation is UX only. The backend validates again. Show field errors and loading, success and error states.
10. Provide `loading.tsx`, `error.tsx` and `not-found.tsx` where relevant. Set page metadata.
11. Only `NEXT_PUBLIC_*` env vars in client code. No secrets.
12. Typed props, small components. Extract duplicated UI at the second repetition.
13. Do not create backend structures (modules, repositories, DB schemas) in the frontend.

---

## B. Backend rules

1. Architecture: Modular MVC + Service + Repository + Zod + DTO view. Module files: `<module>.schema|controller|service|repository|model|view|types.ts` and `index.ts`.
2. Route handlers live in `src/app/api/v1/<module>/route.ts` (and `[id]/route.ts`) and stay thin. They delegate to the controller only.
3. No business logic or DB queries in routes or controllers. Services hold business rules and never use `NextResponse`. Repositories own all DB access.
4. Validate every external input (body, params, query, env) with Zod. Derive types with `z.infer`. Use `.safeParse()`. Never use `any` to bypass validation.
5. Map every response through a view/DTO. Never return raw entities, password hashes, secrets or internal fields.
6. Use the standard envelope: `{ status, message, data }` or `{ status: false, message, errors[] }`, with correct HTTP status codes and the shared response helpers.
7. Use the centralized `AppError` and error handler. No repeated try/catch blocks. Never expose stack traces, DB errors or internals.
8. Enforce authentication and authorization on the server at every protected operation. Never trust client-supplied identity.
9. Paginate lists (default limit, max 100). Filter and search in the repository, never in memory.
10. Secrets only from validated env vars. Reuse the DB connection. Never log passwords, tokens or personal data.
11. Rate-limit sensitive endpoints using shared storage for multi-instance or serverless deployments.
12. Keep modules small and self-contained. Create only the files that are needed.
13. Add unit tests (schemas, services) and integration tests (routes, auth, validation failures) for new modules.
14. Do not create frontend component, section or constants structures in the backend.

---

## C. Full-stack rules (UI + API in one repo)

1. Use the frontend rules for UI code and the backend rules for API code. Keep responsibilities separate.
2. Frontend never imports repositories, models, services or DB code. The bridge is HTTP via `services/` to `/api/v1/...`.
3. Backend never imports UI components, sections or frontend constants.
4. Shared Zod schemas and inferred types live only in `src/shared/contracts/`. Do not duplicate types by hand.
5. Server-only files use `import "server-only"` and are never imported by `"use client"` files. Only `NEXT_PUBLIC_*` reaches the browser.
6. All API responses use the standard envelope. The frontend parses it through one shared fetcher and maps `errors[]` to form fields.
7. Auth uses HttpOnly, Secure cookies set by the backend. No tokens in `localStorage`. Authorization is always enforced on the server. Frontend guards are UX only. Add CSRF protection for cookie-authenticated mutations.
8. Backend validation is the authority. Frontend validation is UX.
9. Build features in this order: contract → backend module and route → frontend service, components, sections, page → loading, empty and error states → tests.
10. Version the API (`/api/v1`). Add `/api/v2` rather than breaking v1.

---

## D. Global rules (always)

1. TypeScript strict mode. No `any`.
2. Consistent naming: components `PascalCase.tsx`, hooks `use-name.ts`, backend files `<module>.<layer>.ts`.
3. One source of truth per concern: copy in `constants/`, contracts in `shared/`, business rules in services.
4. Validate env with Zod at startup. Document every variable in `.env.example`. Never commit secrets.
5. No unnecessary abstractions or files for trivial features.
6. Run lint, typecheck and tests before finishing a task.

