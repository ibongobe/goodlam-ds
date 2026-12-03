# @goodlam/spec

The Goodlam DS JSON source of truth: schemas (JSON Schema draft 2020-12), placeholder examples, and validation (ajv).

Files:

- `schemas/` — token manifest, collections, themes, components, rules, anti-slop, reasoning; shared tree `$defs` live in `token-tree.schema.json` (DTCG 2025.10, including `$deprecated`)
- `examples/tokens.json` — the manifest; it points at the collections `examples/tokens/base.tokens.json`, `role.tokens.json`, `components.tokens.json` and the theme overlays in `examples/tokens/themes/`
- the rest of `examples/` — drafts for review, not the brand and not accepted product rules

```bash
pnpm --filter @goodlam/spec validate
pnpm --filter @goodlam/spec test
```
