# Goodlam DS

A commercial AI-first design system for React only. JSON is the single source of truth. Stack: React, Tailwind v4, React Aria Components. The differentiator is anti-slop rules and AI agents (MCP / skills).

Already decided: an OSS core + Pro model (MIT for core, a proprietary license for Pro, a one-time perpetual payment with a year of updates); repository `goodlam-ds`, npm scope `@goodlam`; the v0 starter component set; light/dark themes and display modes base / high contrast; token layers base / role / component; RTL in v0; i18n is only what is built into React Aria; demo/docs use Next.js + Fumadocs; browsers Chrome 111+, Safari 16.4+, Firefox 128+. The Pro price comes later (ballpark $199 one-time). Tooling and size limits have been accepted as the working baseline.

Local monorepo (pnpm workspaces): `@goodlam/spec` (schemas and the JSON source of truth: the manifest, base / role / components collections, scale and typography rules), `@goodlam/tokens` (CSS/TS generator with the `--gd-` prefix and the brand helper), `@goodlam/react` (currently only a placeholder button, not wired to the variables), `@goodlam/docs` (showcase on Next.js + Fumadocs), `@goodlam/mcp` (stdio MCP server in core), and `skills/goodlam-ds` (Agent Skill). Tokens were assembled from the DS-for-agents Figma file and the t16u/t18u/t19u decisions. Canonical docs URL (metadataBase and schema `$id`) is `https://goodlam-ds.vercel.app`. This stage did not include a push or a deploy.

```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm test
pnpm validate
pnpm build
pnpm size
pnpm dev
```

Showcase: `pnpm dev`, then [http://localhost:3000/docs](http://localhost:3000/docs). Pages: Overview, Color, Size, Border width, Radius, Opacity, Shadow, Typography, Display modes, Principles, Agents, Anti-slop, MCP and Skill. Theme and mode switchers apply to the whole showcase; page data is read from the JSON and the generated files.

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
