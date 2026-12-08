# 0.2. Base stack

The `goodlam-ds` monorepository was assembled locally in `/workspace/goodlam-ds`. A GitHub repository was not created in this task (there is a separate ban on creating a remote). Nothing was published to npm.

## Structure

- `packages/tokens` — `@goodlam/tokens`. CSS/TS generator from `@goodlam/spec` (placeholder tokens) and a JS brand helper. Components are not wired to the variables yet.
- `packages/react` — `@goodlam/react`. React 19, React Aria Components, Tailwind v4, `tailwind-variants`. In v0, only `Button` was added to prove the pipeline.
- `packages/mcp` — `@goodlam/mcp`. Official TypeScript MCP SDK over stdio, plus the Agent Skill at `skills/goodlam-ds/SKILL.md`. Both are in core (t18u).
- `apps/docs` — `@goodlam/docs`, Next.js + Fumadocs (`create-fumadocs-app` template). The site has a `Button` preview.
- pnpm workspaces, a shared `tsconfig.base.json` (strict, `noUncheckedIndexedAccess`), shared Biome 2.6.
- Local CI: `.github/workflows/ci.yml` (lint, typecheck, test, validate, build, size). Until a GitHub repository exists, the workflow does not run on a remote.

## Button

Styles are a neutral placeholder, not the brand. Variants `primary` / `secondary` / `ghost`. Import: `@goodlam/react/button` (and from the `@goodlam/react` barrel).

`I18nProvider` and `lang` / `dir` sync are wired in `apps/docs`. Equal horizontal padding uses `px` (physical, but symmetrical — RTL-safe).

## Package builds

JS is built by tsup 9 (ESM). `.d.ts` is written by `tsc --emitDeclarationOnly`: TypeScript 7 does not provide a compiler API, and `rollup-plugin-dts` inside tsup therefore does not work (even with tsup 9; the suggested `@typescript/typescript6` fallback was not added).

esbuild/tsup strips the `"use client"` directive, so it is prepended to `dist/*.js` by `packages/react/scripts/prepend-use-client.mjs`.

## Size

The simple-component budget from [02](02-quality-and-performance.md): ≤ 20 kB gzip, React external, RAC inside.

size-limit 14 automatically externalizes all `peerDependencies`. `@goodlam/react` lists `react-aria-components` and `tailwind-variants` as peers, so size-limit would measure only the wrapper (~540 B) and would not check the budget from document 02. The actual check is `packages/react/scripts/check-size.mjs` (esbuild 0.28.2, minify ESM, gzip -9). `size-limit` is kept as `size:wrapper`.

`tailwind-variants` v4, full `tv()`: 17.7 kB gzip on its own; together with RAC Button (~13.1 kB) that is 30.9 kB and the budget is missed. Components therefore use `tailwind-variants/lite` (5.7 kB gzip, without built-in twMerge). Button result: **19.0 kB gzip / 20 kB limit**.

## Checks (30 November 2026, Europe/Paris)

All commands from the repository root passed:

- `pnpm lint` — Biome check, no errors
- `pnpm typecheck` — tokens, react, docs (`next typegen && tsc --noEmit`)
- `pnpm test` — 2 Button tests (render + axe-core), both green
- `pnpm build` — tokens, react, Next.js 16.4.6 docs (`metadataBase` is `https://goodlam-ds.vercel.app`; deploy still waits for an explicit yes)
- `pnpm size` — Button 20.0 kB gzip (19,996 B), 20 kB limit, ok; TextField 23.9 kB gzip, 24 kB limit (raised from 20 kB in t59u for the RAC Button clear control; waits for confirmation)

## How to run docs

```bash
pnpm install
pnpm build
pnpm dev
```

## Open questions

1. A GitHub push is deferred until real tokens exist (decision: we will push together with the tokens). The `ibongobe/goodlam-ds` repository is not being created yet.
2. Canonical docs-site URL for `metadataBase` and schema `$id`: `https://goodlam-ds.vercel.app` (t18u). Deploy only after an explicit yes.
3. The tools and numeric limits from document 02 are still “accepted as working”, without an explicit “I confirm”.
