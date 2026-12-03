# @goodlam/spec

The Goodlam DS JSON source of truth: schemas (JSON Schema draft 2020-12), the source-of-truth documents, the per-component agent rules MD, and validation (ajv).

Files:

- `schemas/` — token manifest, collections, themes, components, rules, anti-slop, reasoning; shared tree `$defs` live in `token-tree.schema.json` (DTCG 2025.10, including `$deprecated`)
- `examples/tokens.json` — the manifest; it points at the collections `examples/tokens/base.tokens.json`, `role.tokens.json`, `components.tokens.json` and the theme overlays in `examples/tokens/themes/`
- `examples/components.json`, `rules.json`, `anti-slop.json`, `reasoning.json` — component contracts, system rules, anti-slop, decision log
- `rules/<id>.rules.md` — source of truth for component placement rules for agents (for example `rules/button.rules.md`)
- `examples/component-rules/<id>.rules.json` — machine mirror of the rules MD (MCP `check_violations`, showcase Do / Don't)

```bash
pnpm --filter @goodlam/spec validate
pnpm --filter @goodlam/spec test
```
