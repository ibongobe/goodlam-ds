# Goodlam DS — positioning and scope

Document for task 0.1 (Stage 0). Updated 30 November 2026 (Europe/Paris). Task 0.1 was closed on Evgeny’s decisions: repository `goodlam-ds`, npm scope `@goodlam`, Next.js + Fumadocs, i18n is only what is built into React Aria, and the Tailwind v4 browser floor. The tools and limits from [02-quality-and-performance.md](02-quality-and-performance.md) were accepted as the working baseline (reply “a”, without an explicit “I confirm”). The exact Pro price comes later; the preliminary ballpark is $199 one-time.

Working rule: do not record facts or decisions that are not in the brief, in Notion, or in Evgeny’s explicit answers. Proposals are marked separately.

Sources:

- Evgeny’s brief and answers to the 0.1 questions (chat, 30 November 2026);
- Notion: [Goodlam DS](https://app.notion.com/p/428878d5c99d8041b580f7027c0ddc18), task [0.1](https://app.notion.com/p/428878d5c99d81088537c71300cb05cf), [Stage 0](https://app.notion.com/p/428878d5c99d81cab7daff5af89702e1) tasks;
- comparison of analogues and recommendations: [01-recommendations.md](01-recommendations.md);
- quality and performance standard: [02-quality-and-performance.md](02-quality-and-performance.md);
- Google Drive: no relevant documents were found.

Roles (recorded from the brief): Evgeny owns design and management; engineering is a separate responsibility. Missing decisions are not invented; they are asked of Evgeny.

## What this is

Goodlam DS is a commercial AI-first design system for React only. JSON is the single source of truth (`tokens.json`, `components.json`, `rules.json`, `anti-slop.json`, `reasoning.json`). Stack: React, Tailwind v4, and React Aria Components. The main differentiator is anti-slop rules and AI agents (MCP / skills): agents take tokens, components, and states only from the system and do not invent what is missing. The product model is OSS core + Pro; the target audience is AI-first startups and new projects.

## Positioning and differentiators

- An AI-first design system, not an “ordinary” component library with documentation added after the fact.
- React only — other UI frameworks are not part of the product.
- JSON as the single source of truth for tokens, components, rules, anti-slop, and reasoning.
- Differentiator: anti-slop rules + agents (MCP / skills).
- A commercial product with an OSS core + Pro model. License: MIT for core, proprietary for Pro; payment is a one-time perpetual fee with a year of updates included and optional renewal. — recorded (from Evgeny’s answer). The exact price and seat scheme will be decided later; the preliminary ballpark is $199 one-time (not recorded as a decision).
- Top-level audience: AI-first startups and new projects (ICP details are not specified).

Comparative claims against specific competitors are not made. The repository [ibongobe/Antislop-design-system](https://github.com/ibongobe/Antislop-design-system) is a separate product and currently has no relationship to Goodlam DS.

## Evgeny’s decisions (recorded)

1. License model: MIT for the public core, a proprietary license for Pro; a one-time perpetual payment, 1 year of updates included, then optional renewal. — recorded (from Evgeny’s answer). The core/Pro split is as in [01-recommendations.md](01-recommendations.md). Exact price and seats come later; ballpark $199 one-time (not recorded as a decision).
2. `Antislop-design-system` is a separate product; there is no current relationship.
3. Repository: name `goodlam-ds`, npm scope `@goodlam`, GitHub account `ibongobe`; core is public, PRO is private. — recorded (from Evgeny’s answer). A GitHub repository does not need to be created in this iteration.
4. The v0 starter component set from [01-recommendations.md](01-recommendations.md) was accepted. — recorded (from Evgeny’s answer).
5. There are no brand tokens or a Figma source yet; Evgeny will prepare them. v0 uses a neutral placeholder set.
6. v0 needs light and dark themes, with different contrast levels (for example, standard and high contrast). Tokens live in layers: base (primitive), role (semantic), component. The role layer has a brand color that the end user can change.
7. Demo/docs: Next.js + Fumadocs; packages are built with Vite/tsup; Storybook is not part of v0. — recorded (from Evgeny’s answer).
8. RTL is in v0 scope. i18n in v0 is only React Aria’s built-in locale-aware i18n (`I18nProvider`, locale, writing direction), without catalogs of product strings. — recorded (from Evgeny’s answer).

## In scope v0

“v0” means the scope of Stage 0 (Foundation & Setup) from Notion plus Evgeny’s decisions above. Tasks 0.2–0.8 are not being executed yet.

- Positioning and scope (this task 0.1). — recorded (from the brief)
- Base stack: repository, React + Tailwind v4 + React Aria Components, TypeScript, CI, a basic `package.json`. — recorded (from the brief)
- JSON source of truth: schemas for the five files and validation (task 0.3 names Zod / JSON Schema; a concrete choice has not been made). — recorded (from the brief)
- Generation of CSS variables and TypeScript types from JSON, integrated into the build. — recorded (from the brief)
- A minimal foundation token set: color (semantic + raw), spacing, typography, radius, shadow, border; anti-slop rules at the token level. — recorded (from the brief)
- Token layers base / role / component; a swappable brand color in role; light / dark themes and contrast levels. — recorded (from Evgeny’s answer)
- A neutral placeholder token set until Evgeny’s brand arrives. — recorded (from Evgeny’s answer)
- RTL in v0. — recorded (from Evgeny’s answer)
- A basic MCP / Agent Skill skeleton: reading JSON, serving rules and anti-slop to agents, and stop-on-missing-data behaviour. — recorded (from the brief)
- Documentation and principles: DESIGN.md, AGENTS.md, must / must-not lists, agent behaviour rules. — recorded (from the brief)
- A first public skeleton: landing / docs page, basic component examples, a feedback loop. — recorded (from the brief)
- React Aria’s built-in i18n (`I18nProvider`, locale, `dir`) as default v0 behaviour; there are no full catalogs of product strings. — recorded (from Evgeny’s answer)
- The v0 starter component set from [01-recommendations.md](01-recommendations.md). — recorded (from Evgeny’s answer)
- License: MIT for core, proprietary for Pro; perpetual with a year of updates. — recorded (from Evgeny’s answer)
- A high code standard, a small bundle, and fast render; concrete limits and tools are in [02-quality-and-performance.md](02-quality-and-performance.md). The requirement is recorded (from Evgeny’s answer); the tools and limits were accepted as the working baseline (reply “a”, not explicitly confirmed).
- Docs/demo on Next.js + Fumadocs; package builds in the monorepo (Vite/tsup). — recorded (from Evgeny’s answer)
- v0 browser floor: Chrome 111+, Safari 16.4+, Firefox 128+ (the official Tailwind v4 floor). — recorded (from Evgeny’s answer)

## Out of scope

- Any UI frameworks other than React (Vue, Svelte, Angular, and so on). — recorded (from the brief): the product is React only
- A relationship or migration with [ibongobe/Antislop-design-system](https://github.com/ibongobe/Antislop-design-system). — recorded (from Evgeny’s answer): a separate product
- Publishing, deploying, and creating or pushing a GitHub repository as part of the current 0.1 work. — recorded (from the brief of the current session)
- Brand tokens and a Figma source in v0 (they will come later, from Evgeny). — recorded (from Evgeny’s answer)
- Inventing missing decisions without Evgeny’s confirmation. — recorded (from the brief)
- A Figma plugin and Storybook as a required part of Stage 0. — proposal, needs confirmation (recommendation: do not include in v0)
- Native platforms (iOS / Android) and cross-platform wrappers. — proposal, needs confirmation
- Full catalogs of product strings (i18next / equivalent) in v0 — beyond React Aria’s built-in i18n. — recorded as out of scope for v0 (from Evgeny’s answer)

## Technical principles

- JSON is the only source of truth; generators produce CSS variables and TypeScript types from it.
- Tokens are wired into Tailwind v4 through `@theme`.
- Tokens live in three layers: base (primitive) → role (semantic, including the swappable brand color) → component.
- Themes: light and dark, each with contrast levels (standard / high contrast).
- Accessibility of interactive components is built on React Aria Components, not a custom a11y layer.
- JSON schemas are validated (task 0.3 names Zod / JSON Schema; the tool has not been chosen).
- For agents, stop-on-missing-data applies: if the source of truth has no data, the agent stops and asks rather than inventing.
- Layout accounts for RTL (CSS logical properties, `dir` from the locale). — recorded
- v0 includes React Aria’s `I18nProvider` (locale, direction, built-in component strings). — recorded (from Evgeny’s answer)

## Purpose of the five JSON files

The file names are recorded (from the brief). One-line purpose descriptions are a proposal and need confirmation; the detailed schema is task 0.3 and is not designed here.

- `tokens.json` — proposal, needs confirmation: design tokens in the base / role / component layers (color, spacing, typography, radius, shadow, border, themes, and contrast).
- `components.json` — proposal, needs confirmation: component contracts (API, variants, states).
- `rules.json` — proposal, needs confirmation: system usage rules (must / must-not, composition limits).
- `anti-slop.json` — accepted in 0.7 as the token-level catalog of prohibitions that keep agents from inventing UI outside the system. Unconfirmed rules stay `proposal`.
- `reasoning.json` — proposal, needs confirmation: justifications for decisions, so an agent can explain a choice instead of improvising.

## Short explanations (for the unconfirmed points)

Evgeny asked what MIT, monorepo, Vite, tsup, and Fumadocs mean.

- **MIT** — an open permissive license: the code may be used, changed, and sold freely, including in commercial products; the copyright notice must be preserved. No warranty. This is the standard for an open core.
- **Monorepository (monorepo)** — one git repository that contains several packages (tokens, React components, later MCP) and the documentation app. This makes it easier to keep JSON, components, and docs on one version.
- **Vite** and **tsup** — tools for building npm packages: TypeScript sources become what people get from `npm install`. This is not the documentation site.
- **Fumadocs** — a ready-made documentation and landing framework on top of Next.js (pages, search, MDX). It was accepted for demo/docs in v0.

## Remaining questions

Task 0.1 on positioning and scope is closed. Left outside 0.1:

1. The exact Pro price and seat scheme — to be decided later; Evgeny’s preliminary ballpark: $199 one-time (not recorded as a decision).
2. The tools and limits from [02-quality-and-performance.md](02-quality-and-performance.md) were accepted as the working baseline; there was no explicit “I confirm” (reply “a”).
