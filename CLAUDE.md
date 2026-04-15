# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Critical: Next.js 16 Breaking Changes

**Always read `node_modules/next/dist/docs/` before writing Next.js-specific code.** This project uses Next.js 16.2.3, which has significant breaking changes from earlier versions:

- **Turbopack is default** — `next dev` and `next build` both use Turbopack. Custom `webpack` config in `next.config.ts` will cause build failures.
- **`next lint` is removed** — linting is done via `eslint` directly (already reflected in `package.json`). `next build` no longer runs lint.
- **`middleware.ts` is replaced by `proxy.ts`** — the middleware convention changed.
- **`serverRuntimeConfig`/`publicRuntimeConfig` removed** — use `process.env` directly; prefix with `NEXT_PUBLIC_` for client-accessible values.
- **`experimental.dynamicIO` renamed to `cacheComponents`** (top-level config key).
- **AMP support fully removed.**

Key docs to read before coding:
- `node_modules/next/dist/docs/01-app/01-getting-started/` — App Router fundamentals
- `node_modules/next/dist/docs/01-app/02-guides/upgrading/version-16.md` — full v16 migration guide
- `node_modules/next/dist/docs/01-app/03-api-reference/` — API reference

## Commands

```bash
npm run dev      # Start dev server (Turbopack)
npm run build    # Production build (Turbopack)
npm run start    # Start production server
npm run lint     # Run ESLint (eslint, not next lint)
```

No test runner is configured yet.

## Architecture

This is a Next.js 16 App Router project with TypeScript and Tailwind CSS v4.

**Stack:**
- Next.js 16.2.3 (App Router, React 19)
- Tailwind CSS v4 — configured via PostCSS (`postcss.config.mjs`); uses `@import "tailwindcss"` in CSS, not the v3 `@tailwind` directives
- TypeScript strict mode; path alias `@/*` → `./src/*`

**Source layout:** `src/app/` — all routes and UI live here under the App Router convention. Route segments are folders; a folder becomes a public route only when it contains a `page.tsx` or `route.ts` file.

**Routing files:**
| File | Purpose |
|------|---------|
| `layout.tsx` | Shared UI wrapper (persists across navigations) |
| `page.tsx` | Renders a route |
| `route.ts` | API endpoint (replaces `pages/api/`) |
| `loading.tsx` | Suspense skeleton |
| `error.tsx` | Error boundary |
| `proxy.ts` | Request proxy (replaces `middleware.ts`) |

Use `(group)` folders to share layouts without affecting URLs. Use `_folder` for non-routable colocated files.

**Server vs Client Components:** Components are Server Components by default. Add `'use client'` only when you need browser APIs, event handlers, or React hooks. Keep the client boundary as low in the tree as possible.
