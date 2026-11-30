---
name: next-project-str-frontend
description: Use when creating, refactoring or maintaining Next.js App Router frontend/UI code (pages, sections, components, responsive layout, styling, centralized content and constants, client data fetching). Enforces a consistent component/section/constants structure with TypeScript.
---

# Next.js Frontend Project Structure (next-project-str-frontend)

Always follow this architecture for Next.js frontend/UI work: App Router + TypeScript (strict) + reusable components + page sections + centralized content/constants + responsive design.

Do NOT put API logic, DB access, services or repositories in the frontend. Use `next-project-str-backend` for that.

## 1. Directory structure

```
<project_name>/
├── src/
│   ├── app/
│   │   ├── (public)/ ... page.tsx
│   │   ├── (dashboard)/ ... page.tsx
│   │   ├── layout.tsx
│   │   ├── loading.tsx
│   │   ├── error.tsx
│   │   ├── not-found.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/          # primitives: Button, Input, Modal, Card
│   │   ├── common/      # shared: Header, Footer, Pagination, EmptyState
│   │   └── layout/      # Navbar, Sidebar, Container
│   ├── sections/
│   │   └── <page>/      # Hero.tsx, Features.tsx, Pricing.tsx ... one file per section
│   ├── constants/       # centralized content and static data
│   │   ├── site.ts      # brand, meta, nav links
│   │   ├── <page>.ts    # text, headings, lists per page
│   │   └── routes.ts
│   ├── hooks/           # use-<name>.ts
│   ├── services/        # client API callers (fetch wrappers) only
│   ├── lib/             # utils, cn(), formatters, fetcher
│   ├── types/           # shared UI types
│   └── styles/          # tokens, theme if needed
├── public/              # images, icons, fonts
├── .agents/skills/next-project-str-frontend/SKILL.md
└── next.config.ts, package.json, tsconfig.json, README.md
```

Create only what is needed.

## 2. Layer responsibilities

### Pages (`app/**/page.tsx`)
- Thin: compose sections, set metadata (`generateMetadata`/`metadata`), fetch server data if needed.
- No large inline JSX, no hardcoded content.

### Sections (`sections/<page>/`)
- One section per file, named by purpose (`Hero`, `Features`).
- Read text/data from `constants/`, compose `components/`.
- Own the section's layout and responsive behavior.

### Components (`components/`)
- Small, reusable, typed props, single responsibility.
- `ui/` has no business knowledge; `common/` and `layout/` build on `ui/`.
- Prefer composition over many boolean props.

### Constants (`constants/`)
- All user-visible text, nav links, lists, plans, FAQs, SEO strings and static data live here, typed, with `as const` where useful.
- Components and sections must not hardcode copy; update content in one place.

### Hooks / services
- Hooks encapsulate client state and effects; name `useXxx`.
- `services/` only calls the backend (`/api/v1/...`) through a shared fetcher; no business rules; handle loading and error states in the caller.

## 3. Server vs client components
- Default to Server Components. Add `"use client"` only for state, effects, browser APIs or event handlers, and push it as far down the tree as possible.
- Fetch data on the server where possible; avoid fetching in `useEffect` when a server component works.
- Use `next/image`, `next/link`, `next/font`; set `alt` text and image dimensions.

## 4. Styling and responsive design
- One styling system per project (Tailwind or CSS Modules); do not mix.
- Mobile-first; verify at mobile, tablet and desktop breakpoints.
- Use design tokens (colors, spacing, typography) instead of magic values.
- No horizontal scroll at small widths; touch targets at least 44px.

## 5. Forms and validation
- Validate on the client for UX (e.g. Zod + react-hook-form), but never treat it as security; the backend validates again.
- Show field errors, disabled/loading submit state, and success/error feedback.

## 6. Accessibility
- Semantic HTML (`header`, `main`, `nav`, `section`, `footer`), one `h1` per page, logical heading order.
- Labels for inputs, visible focus states, keyboard operable, ARIA only when native semantics are not enough.
- Sufficient color contrast.

## 7. Performance and SEO
- Lazy load heavy components (`next/dynamic`), avoid large client bundles.
- Metadata, Open Graph, canonical URLs per page; `loading.tsx`, `error.tsx`, `not-found.tsx` where relevant.

## 8. Development rules
- TypeScript strict; no `any`; no unused code.
- Naming: components `PascalCase.tsx`, hooks `use-name.ts`, constants `camelCase` exports.
- No duplicated components; extract at the second repetition.
- No secrets or server-only env in client code (only `NEXT_PUBLIC_*` is exposed).
- Keep files small; split sections that grow large.

## 9. New-page checklist
1. Add content to `constants/<page>.ts`.
2. Build sections in `sections/<page>/` using shared components.
3. Compose them in `app/<route>/page.tsx` with metadata.
4. Check responsive, accessibility, loading and error states.

