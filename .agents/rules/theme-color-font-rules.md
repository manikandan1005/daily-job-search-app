---
trigger: always_on
---

# Theme, Color and Font Rules (always apply)

Apply on every UI task: any page, section, component, form or layout, new or edited. Sizes and breakpoints are covered by `next-responsive-design`. This file covers colors, theme (light/dark) and fonts.

## 1. Core rules

1. Never use ad-hoc colors: no raw hex, `rgb()`, `hsl()` or arbitrary Tailwind values like `bg-[#1e40af]` in components. Use the semantic tokens below.
2. Never hardcode a font family in a component or in CSS outside the token file. Use the font tokens.
3. Every color must work in both light and dark mode. Never ship a component that only looks right in one theme.
4. Colors are defined once (in `src/styles/variables.css` and mapped in Tailwind). To change the look of the whole app, change the token, not the components.
5. Text and background must meet WCAG AA contrast: 4.5:1 for body text, 3:1 for large text (18px+ or 14px+ bold) and UI borders/icons.
6. Never convey meaning by color alone (errors, status, links). Add an icon, text or underline.

## 2. Color tokens

Define as CSS variables, with a dark override:

```css
:root {
  /* Brand */
  --color-primary: #2563eb;        /* blue-600 */
  --color-primary-hover: #1d4ed8;  /* blue-700 */
  --color-primary-soft: #eff6ff;   /* blue-50 */
  --color-on-primary: #ffffff;

  /* Surfaces */
  --color-bg: #ffffff;
  --color-surface: #f8fafc;        /* slate-50 */
  --color-surface-raised: #ffffff;
  --color-border: #e2e8f0;         /* slate-200 */

  /* Text */
  --color-text: #0f172a;           /* slate-900 */
  --color-text-secondary: #475569; /* slate-600 */
  --color-text-muted: #64748b;     /* slate-500 */

  /* Status */
  --color-success: #16a34a;
  --color-warning: #d97706;
  --color-danger: #dc2626;
  --color-info: #0284c7;

  /* Focus */
  --color-ring: #2563eb;
}

.dark {
  --color-primary: #60a5fa;        /* blue-400 */
  --color-primary-hover: #93c5fd;  /* blue-300 */
  --color-primary-soft: #172554;   /* blue-950 */
  --color-on-primary: #0f172a;

  --color-bg: #020617;             /* slate-950 */
  --color-surface: #0f172a;        /* slate-900 */
  --color-surface-raised: #1e293b; /* slate-800 */
  --color-border: #1e293b;

  --color-text: #ffffff;
  --color-text-secondary: #cbd5e1; /* slate-300 */
  --color-text-muted: #94a3b8;     /* slate-400 */

  --color-success: #4ade80;
  --color-warning: #fbbf24;
  --color-danger: #f87171;
  --color-info: #38bdf8;

  --color-ring: #60a5fa;
}
```

Tailwind v4 mapping (`@theme inline`) so classes use the tokens:

```css
@theme inline {
  --color-primary: var(--color-primary);
  --color-primary-hover: var(--color-primary-hover);
  --color-primary-soft: var(--color-primary-soft);
  --color-on-primary: var(--color-on-primary);
  --color-bg: var(--color-bg);
  --color-surface: var(--color-surface);
  --color-surface-raised: var(--color-surface-raised);
  --color-border: var(--color-border);
  --color-text: var(--color-text);
  --color-text-secondary: var(--color-text-secondary);
  --color-text-muted: var(--color-text-muted);
  --color-success: var(--color-success);
  --color-warning: var(--color-warning);
  --color-danger: var(--color-danger);
  --color-info: var(--color-info);
}
```
(Tailwind v3: map the same names in `theme.extend.colors` with `var(--color-*)`.)

### Usage

| Need | Use |
|---|---|
| Page background | `bg-bg` |
| Section / card background | `bg-surface`, `bg-surface-raised` |
| Divider, card border, input border | `border-border` |
| Headings, primary text | `text-text` |
| Paragraphs, descriptions | `text-text-secondary` |
| Hints, captions, placeholders | `text-text-muted` |
| Primary button / link / accent | `bg-primary text-on-primary hover:bg-primary-hover`, `text-primary` |
| Tinted highlight, badge background | `bg-primary-soft text-primary` |
| Errors, success, warnings, info | `text-danger`, `text-success`, `text-warning`, `text-info` |
| Keyboard focus | `focus-visible:ring-2 ring-ring ring-offset-2` |

Do not write paired `text-slate-900 dark:text-white` in components. The tokens already switch with the theme.

## 3. Light / dark theme

- Class strategy: `.dark` on `<html>`. Use `next-themes` (or equivalent) with `attribute="class"`, `defaultTheme="system"`, `enableSystem`.
- Avoid flash of wrong theme: set the theme before first paint (`suppressHydrationWarning` on `<html>` with the theme provider).
- Provide a theme toggle in the navbar; persist the choice.
- Images, logos and illustrations must have a dark-mode variant or work on both backgrounds.
- Shadows in dark mode: prefer borders or lighter surfaces over heavy shadows.

## 4. Fonts

Load fonts only with `next/font` (self-hosted, `display: "swap"`, `subsets: ["latin"]`), expose them as CSS variables, and reference only the tokens.

```ts
// src/app/fonts.ts (replace the font names with the project's chosen fonts)
import { Inter } from "next/font/google";
export const fontSans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
// Optional distinct heading font:
// export const fontHeading = Poppins({ subsets: ["latin"], weight: ["600","700","800"], variable: "--font-heading", display: "swap" });
```

```css
:root {
  --font-body: var(--font-sans), ui-sans-serif, system-ui, sans-serif;
  --font-display: var(--font-heading, var(--font-sans)), ui-sans-serif, system-ui, sans-serif;
  --font-code: ui-monospace, SFMono-Regular, Menlo, monospace;
}
body { font-family: var(--font-body); }
h1, h2, h3, h4 { font-family: var(--font-display); }
code, pre, kbd { font-family: var(--font-code); }
```

Rules:
- Maximum 2 font families (body + optional heading) plus the system mono stack.
- Load only the weights actually used. Allowed weights: 400 (body), 500 (UI labels), 600 (buttons, H3, badges), 700 (H1, H2), 800 (H1 on desktop 1920+).
- Use the `font-sans` / `font-heading` / `font-mono` utilities; never `font-['Name']` or inline `fontFamily`.
- Numbers in tables and dashboards: add `tabular-nums`.
- Sizes, line-heights and per-screen scaling follow `next-responsive-design`, not this file.

## 5. Utilities and effects

Use the shared utilities instead of re-creating them:

| Class | Purpose |
|---|---|
| `.glass-panel` | Translucent blurred header or card (use `--color-surface` with alpha plus `backdrop-blur`) |
| `.hover-lift` | Subtle elevation on interactive cards and clickable blocks |
| `.gradient-text-primary` | Gradient on emphasized headings (primary tones only; keep contrast) |

- Transitions: `transition-colors` or `transition-all duration-300`, never longer than 400ms for UI feedback.
- Respect `prefers-reduced-motion`: disable transforms and long animations inside `@media (prefers-reduced-motion: reduce)`.
- Gradients and glass effects must stay readable in both themes.

## 6. Border radius and elevation tokens

- Use shared tokens (`--radius-sm: 6px`, `--radius-md: 10px`, `--radius-lg: 16px`) through `rounded-sm|md|lg`. No random `rounded-[13px]`.
- Elevation: at most 3 levels (`shadow-sm`, `shadow-md`, `shadow-lg`).

## 7. Review checklist (before finishing any UI task)

1. No hex, rgb, hsl or arbitrary color values in components.
2. Checked in light and dark mode.
3. Contrast meets AA for text, borders and icons.
4. No hardcoded font families; only token-based utilities. Only allowed weights used.
5. Status is not shown by color alone.
6. Focus state is visible on every interactive element.
7. New colors or fonts needed? Add a token in `variables.css`, don't inline it.

