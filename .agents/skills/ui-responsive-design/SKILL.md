---
name: ui-responsive-design
description: Use whenever creating, editing or refactoring ANY page, section, card, form, table or layout in a Next.js project. Enforces a strict 5-tier responsive system (Mobile, Tablet, Laptop 1, Laptop 2, Desktop) covering width, height, spacing, grid, font family, text size, weight, line-height. Always build mobile first, then escalate tier by tier.
---

# Next.js Responsive Design (5 Screens)

Apply on every create or edit task that touches UI. This skill covers responsiveness only (layout, size, spacing, typography). Colors and theme come from the project's existing tokens; do not change them here.

## 0. Golden workflow (mandatory order)

When asked to create or edit anything in the UI:

1. **Mobile first.** Build or fix the mobile layout and typography completely before anything else (base classes, no prefix).
2. **Tablet.** Add `tab:` overrides.
3. **Laptop 1.** Add `lap1:` overrides.
4. **Laptop 2.** Add `lap2:` overrides.
5. **Desktop.** Add `desk:` (and `xdesk:` for 2560px) overrides.

Rules:
- Never write desktop styles first and shrink down. Never use `max-width` media queries to patch mobile.
- Every new or edited element must define its size/spacing/typography for all 5 tiers (inherit only when the value is truly identical).
- When editing for one tier, re-check the other four so nothing regresses.
- Nothing may overflow horizontally at any width.

## 1. The 5 screens

| # | Screen | Prefix | Range (CSS px) | Test viewports |
|---|--------|--------|----------------|----------------|
| 1 | **Mobile** | base | `< 640` | 360×800, 390×844, 430×932 |
| 2 | **Tablet** | `tab:` | `640 – 1023` | 768×1024, 820×1180, 1023×768 |
| 3 | **Laptop 1** (small and standard laptops) | `lap1:` | `1024 – 1439` | 1280×720, 1366×768 |
| 4 | **Laptop 2** (HD and MacBook-class laptops) | `lap2:` | `1440 – 1919` | 1440×900, 1512×982 |
| 5 | **Desktop** | `desk:` / `xdesk:` | `1920+` (`xdesk:` from 2560) | 1920×1080, 2560×1440 |

Note: 1920×1080 "Full HD laptop" is treated as Desktop (1920) so there is one rule for that width.

### Breakpoint setup

Tailwind v4 (`globals.css`):
```css
@theme {
  --breakpoint-tab: 640px;
  --breakpoint-lap1: 1024px;
  --breakpoint-lap2: 1440px;
  --breakpoint-desk: 1920px;
  --breakpoint-xdesk: 2560px;
}
```
Tailwind v3 (`tailwind.config.ts`):
```ts
theme: { screens: { tab: "640px", lap1: "1024px", lap2: "1440px", desk: "1920px", xdesk: "2560px" } }
```
Do not mix these with default `sm/md/lg/xl` in the same project. Use only the 5-tier names.

## 2. Typography per screen

Font family: always the project font through tokens (`font-sans` for body, `font-heading` if defined, loaded with `next/font`). Never hardcode a font name in a component. Use only weights 400, 500, 600, 700, 800. Size in `rem` (16px base).

| Token | Mobile | Tablet | Laptop 1 | Laptop 2 | Desktop 1920 | XDesktop 2560 |
|---|---|---|---|---|---|---|
| **H1** size / line-height | 32 / 40 | 40 / 48 | 48 / 56 | 56 / 64 | 64 / 72 | 80 / 88 |
| H1 weight / tracking | 700 / -0.01em | 700 / -0.01em | 700 / -0.015em | 700 / -0.02em | 800 / -0.02em | 800 / -0.025em |
| **H2** size / line-height | 26 / 34 | 32 / 40 | 36 / 44 | 40 / 48 | 48 / 56 | 56 / 64 |
| H2 weight | 700 | 700 | 700 | 700 | 700 | 700 |
| **H3** size / line-height | 20 / 28 | 22 / 30 | 24 / 32 | 26 / 34 | 28 / 36 | 32 / 40 |
| H3 weight | 600 | 600 | 600 | 600 | 600 | 600 |
| **Body** size / line-height | 16 / 24 | 16 / 26 | 16 / 26 | 17 / 28 | 18 / 30 | 20 / 32 |
| Body weight | 400 | 400 | 400 | 400 | 400 | 400 |
| **Small / caption** | 14 / 20 | 14 / 20 | 14 / 20 | 14 / 22 | 15 / 22 | 16 / 24 |
| **Button text** size / weight | 16 / 600 | 16 / 600 | 16 / 600 | 16 / 600 | 18 / 600 | 18 / 600 |
| **Badge / label** size / weight | 12 / 600 | 12 / 600 | 12 / 600 | 13 / 600 | 14 / 600 | 14 / 600 |

Badge/label is always uppercase with `tracking-wider`. Body line length stays between 45 and 75 characters (`max-w-prose` or `max-w-[65ch]`).

### Implement as CSS tokens (recommended)

Define once in `globals.css`, override per breakpoint, and use the tokens everywhere instead of ad-hoc `text-*` classes:

```css
:root {
  --fs-h1: 2rem;      --lh-h1: 2.5rem;   --fw-h1: 700;
  --fs-h2: 1.625rem;  --lh-h2: 2.125rem;
  --fs-h3: 1.25rem;   --lh-h3: 1.75rem;
  --fs-body: 1rem;    --lh-body: 1.5rem;
  --fs-small: 0.875rem; --lh-small: 1.25rem;
}
@media (min-width: 640px)  { :root { --fs-h1: 2.5rem; --lh-h1: 3rem; --fs-h2: 2rem; --lh-h2: 2.5rem; --fs-h3: 1.375rem; --lh-h3: 1.875rem; --lh-body: 1.625rem; } }
@media (min-width: 1024px) { :root { --fs-h1: 3rem; --lh-h1: 3.5rem; --fs-h2: 2.25rem; --lh-h2: 2.75rem; --fs-h3: 1.5rem; --lh-h3: 2rem; } }
@media (min-width: 1440px) { :root { --fs-h1: 3.5rem; --lh-h1: 4rem; --fs-h2: 2.5rem; --lh-h2: 3rem; --fs-h3: 1.625rem; --lh-h3: 2.125rem; --fs-body: 1.0625rem; --lh-body: 1.75rem; } }
@media (min-width: 1920px) { :root { --fs-h1: 4rem; --lh-h1: 4.5rem; --fw-h1: 800; --fs-h2: 3rem; --lh-h2: 3.5rem; --fs-h3: 1.75rem; --lh-h3: 2.25rem; --fs-body: 1.125rem; --lh-body: 1.875rem; --fs-small: 0.9375rem; --lh-small: 1.375rem; } }
@media (min-width: 2560px) { :root { --fs-h1: 5rem; --lh-h1: 5.5rem; --fs-h2: 3.5rem; --lh-h2: 4rem; --fs-h3: 2rem; --lh-h3: 2.5rem; --fs-body: 1.25rem; --lh-body: 2rem; --fs-small: 1rem; --lh-small: 1.5rem; } }
```

## 3. Layout, width and spacing per screen

| Property | Mobile | Tablet | Laptop 1 | Laptop 2 | Desktop 1920 | XDesktop 2560 |
|---|---|---|---|---|---|---|
| Container max width | 100% | 960 | 1120 | 1280 | 1440 | 1760 |
| Container side padding | 16 | 24 | 32 | 40 | 48 | 64 |
| Section vertical padding | 48 | 64 | 80 | 96 | 112 | 144 |
| Grid columns (card lists) | 1 | 2 | 3 | 4 | 4 | 4 |
| Grid gap | 16 | 24 | 24 | 32 | 32 | 40 |
| Form fields layout | 1 col | 2 col | 2 col | 2 col | 2 col (max 3) | 2 col (max 3) |
| Button group | stacked, full width | row, auto width | row | row | row | row |
| Table / data view | cards or horizontal scroll | horizontal scroll | table | table | table | table |

Content never stretches past the container max width. Wider screens get larger gutters and larger type, not wider text lines.

## 4. Height and sizing per screen

| Property | Mobile | Tablet | Laptop 1 | Laptop 2 | Desktop 1920 | XDesktop 2560 |
|---|---|---|---|---|---|---|
| Navbar height | 64 | 72 | 72 | 80 | 80 | 88 |
| Button height | 48 (min 44) | 48 | 44 | 48 | 52 | 56 |
| Input height | 48 | 48 | 44 | 48 | 52 | 56 |
| Hero min-height | auto (padding-driven) | `min-h-[60svh]` | `min-h-[calc(100svh-72px)]`, max 640 | `min-h-[calc(100svh-80px)]`, max 760 | `min-h-[calc(100svh-80px)]`, max 880 | max 1040 |
| Card media | `aspect-video` | `aspect-video` | `aspect-[4/3]` | `aspect-[4/3]` | `aspect-[4/3]` | `aspect-[4/3]` |

Height rules:
- Never use fixed `h-[Npx]` on content containers. Use `min-h-*`, padding and `svh`/`dvh` units (not `vh`, which breaks on mobile browser bars).
- Laptop 1 includes short screens (720 and 768 px tall). Hero and above-the-fold content must fit without clipping: reduce vertical padding, never rely on 900px-tall assumptions.
- Sticky elements (navbar, side panels) must leave enough viewport height to scroll content on 720px-tall screens.
- Touch targets on Mobile and Tablet: minimum 44×44 px.

## 5. Usage pattern

```tsx
<section className="py-12 tab:py-16 lap1:py-20 lap2:py-24 desk:py-28 xdesk:py-36">
  <div className="mx-auto w-full px-4 tab:px-6 lap1:px-8 lap2:px-10 desk:px-12 xdesk:px-16
                  tab:max-w-[960px] lap1:max-w-[1120px] lap2:max-w-[1280px] desk:max-w-[1440px] xdesk:max-w-[1760px]">
    <h2 className="text-[length:var(--fs-h2)] leading-[var(--lh-h2)] font-bold">{content.title}</h2>
    <div className="mt-8 grid grid-cols-1 gap-4 tab:grid-cols-2 tab:gap-6 lap2:grid-cols-4 lap2:gap-8 desk:gap-8 xdesk:gap-10 lap1:grid-cols-3">
      {/* cards */}
    </div>
  </div>
</section>
```

If the project already has `Container`, `Button`, `SectionHeading` components, put these tier values inside those components once and reuse them everywhere instead of repeating the classes. All copy comes from `src/constants/`, never hardcoded in JSX.

### Anti-patterns
```tsx
// WRONG: fixed width, desktop-first, one font size for all screens
<div style={{ width: 1200 }}><h2 className="text-5xl">Title</h2></div>
// WRONG: arbitrary values, only one breakpoint, 100vh hero
<div className="w-[1180px] h-[900px] md:text-sm">
```

## 6. Verification checklist (run for every UI change)

1. Mobile at 360, 390, 430: single column, no horizontal scroll, 44px targets, text readable.
2. Tablet at 768, 820, 1023: 2 columns, spacing matches table, no awkward gaps.
3. Laptop 1 at 1280×720 and 1366×768: content and hero fit the short viewport, 3 columns.
4. Laptop 2 at 1440×900 and 1512×982: 4 columns, type steps up correctly.
5. Desktop at 1920×1080 and 2560×1440: content capped at container max, type scaled, nothing stretched or tiny.
6. Confirm width, height, spacing, font size, weight and line-height all match the tables for each tier, and no raw pixel widths or ad-hoc font sizes were added.

