# Goodlam DS

Goodlam DS is an AI-first design system for React. The stack is React, Tailwind v4, and React Aria Components. JSON is the single source of truth for tokens, components, rules, anti-slop, and reasoning. The differentiator is anti-slop rules plus agents (an MCP server and an Agent Skill): agents take tokens, components, and states only from the system and do not invent what is missing.

**Live docs:** [https://goodlam-ds.vercel.app/docs](https://goodlam-ds.vercel.app/docs)

## Packages

This is a pnpm monorepo under the `@goodlam` npm scope.

- `@goodlam/spec` — JSON Schema (draft 2020-12) and the source of truth: the token manifest and the base / typography / role / components collections, plus `components.json`, `rules.json`, `anti-slop.json`, `reasoning.json`, the per-component rules MD (`rules/<id>.rules.md`, the source of truth for placement rules) and its machine mirror (`examples/component-rules/<id>.rules.json`).
- `@goodlam/tokens` — CSS variables and TypeScript types generated from `@goodlam/spec`, using the `--gd-` prefix, plus the `applyBrand` helper.
- `@goodlam/react` — React components on React Aria Components, styled only by the generated `--gd-*` variables. Currently: `Button` (6 types × 6 sizes × 7 states, default size 40) and `TextField` (sizes 48–28 like Button, default 40; clear button, slot before / after; default, hover, focus, loading, skeleton, disabled, danger; placeholder status until review). Button has `shape="rounded"` to line up with fields.
- `@goodlam/mcp` — a stdio MCP server in the open core. It serves tokens, rules, anti-slop, and stop-on-missing-data to agents. The Agent Skill lives at `skills/goodlam-ds`.
- `apps/docs` (`@goodlam/docs`) — the token showcase, built with Next.js and Fumadocs.

## Token architecture

Tokens follow DTCG 2025.10 and are organized in three layers:

1. **base** — primitives (palette, size, radius, and so on). Theme-independent.
2. **role** — semantic tokens, including the user-editable brand color.
3. **component** — bindings for a component. These alias base or role tokens. Scenarios and screens never use base tokens directly: only components or role tokens.

Display has two independent axes: **theme** (`light` | `dark`) and **mode** (`base` | `high-contrast`). High contrast was generated from contrast rules and remains a draft.

## Use with your agent

Install, CSS and Tailwind `@source` setup, Inter font, MCP config, and the Agent Skill: [docs/10-use-with-your-agent.md](docs/10-use-with-your-agent.md). Distribution is via npm (t46u); packages are prepared but not yet published.

## Quick start (monorepo development)


```bash
pnpm install
pnpm dev
```

Then open [http://localhost:3000/docs](http://localhost:3000/docs).

Useful checks from the repository root:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm validate
pnpm build
pnpm size
```

## Browser support

Chrome 111+, Safari 16.4+, and Firefox 128+ (the Tailwind v4 floor).

## Status

Stage 0 (Foundation & Setup). Tokens and the docs showcase are in place. Components will be built from Figma when that source is ready; Button is the first real component (React + RAC on `--gd-button-*` tokens, Fumadocs pages `/docs/button` and `/docs/button-rules`). TextField follows (`/docs/text-field`, `/rules/text-field.rules.md`). High contrast is a draft.

## Contributing

Please use the GitHub Issue templates: Bug, Component request, and AI-slop report. Blank issues are disabled.

## License

The open core is MIT. Pro is proprietary and is licensed separately. See [LICENSE](LICENSE).

## Documentation

- Design principles (must / must-not): [DESIGN.md](DESIGN.md)
- Agent behaviour (stop-on-missing-data): [AGENTS.md](AGENTS.md)
- Positioning, scope, and remaining questions: [docs/00-positioning-and-scope.md](docs/00-positioning-and-scope.md)
- Recommendations (license/Pro, component set, Next.js vs Vite): [docs/01-recommendations.md](docs/01-recommendations.md)
- Code quality, size, and performance: [docs/02-quality-and-performance.md](docs/02-quality-and-performance.md)
- Base monorepo stack: [docs/03-base-stack.md](docs/03-base-stack.md)
- JSON source of truth: [docs/04-json-source-of-truth.md](docs/04-json-source-of-truth.md)
- CSS and TypeScript codegen standard: [docs/05-codegen.md](docs/05-codegen.md)
- How to set Figma up for JSON: [docs/06-figma-to-json-guide.md](docs/06-figma-to-json-guide.md)
- Scales, modes, filled-in values, and questionable colors: [docs/07-token-scales-and-modes.md](docs/07-token-scales-and-modes.md)
- MCP server and Agent Skill: [docs/08-mcp-and-skill.md](docs/08-mcp-and-skill.md)
- DS-for-agents Figma intake: [docs/figma-intake-notes.md](docs/figma-intake-notes.md)
- Research: DTCG 2025.10 and GitLab Pajamas: [docs/research-dtcg-pajamas.md](docs/research-dtcg-pajamas.md)
