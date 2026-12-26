# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

Arcade Vault: platform to play games online and compete for the highest score. README is in Spanish.

Currently still the untouched Create Next App scaffold: no games, scoring, auth or persistence yet.

## Workflow: Spec Driven Design

The project follows spec-driven development with the `/spec` and `/spec-impl` skills from https://github.com/Klerith/fernando-skills (install: `npx skills@latest add Klerith/fernando-skills`).

## Commands

```bash
npm run dev      # dev server (localhost:3000)
npm run build    # production build
npm run start    # serve the build
npm run lint     # ESLint (flat config, core-web-vitals + typescript)
npx next typegen && npx tsc --noEmit   # type check; typegen creates route types such as LayoutProps
```

No test framework is configured.

## Architecture

Next.js 16 App Router (`app/`), React 19, TypeScript strict. `@/*` maps to the repo root.

`next.config.ts` changes default behavior:

- `cacheComponents: true`: data fetching is dynamic by default; cache explicitly with `use cache` / `cacheLife` / `cacheTag`. Uncached or request-time data must sit behind `<Suspense>`. The `runtime` segment config is not supported. Visited routes stay mounted but hidden (React `<Activity>`), so component state survives navigation and effects are cleaned up and re-run. Game loops, timers and input listeners must handle this.
- `partialPrefetching: true`: links prefetch only each route's static App Shell; use `<Link prefetch={true}>` to fetch more.

# Skills
Usa siempre /frontend-design para diseñar la interfaz de usuario.

Tailwind CSS 4 runs through the `@tailwindcss/turbopack` loader (a `turbopack.rules` entry), not PostCSS. There is no `tailwind.config.*`: theme tokens live in `@theme` in `app/globals.css`.
