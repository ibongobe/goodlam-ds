# @goodlam/spec

JSON source of truth Goodlam DS: схемы (JSON Schema draft 2020-12), placeholder-примеры и валидация (ajv).

Файлы:

- `schemas/` — манифест токенов, коллекции, темы, components, rules, anti-slop, reasoning; общие `$defs` дерева — в `token-tree.schema.json` (DTCG 2025.10, включая `$deprecated`)
- `examples/tokens.json` — манифест, указывает на коллекции `examples/tokens/base.tokens.json`, `role.tokens.json`, `components.tokens.json` и оверлеи тем в `examples/tokens/themes/`
- остальные `examples/` — заготовки для ревью, не бренд и не принятые продуктовые правила

```bash
pnpm --filter @goodlam/spec validate
pnpm --filter @goodlam/spec test
```
