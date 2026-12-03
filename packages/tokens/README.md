# @goodlam/tokens

Generator of CSS variables and TypeScript types from the JSON source of truth (`@goodlam/spec`). It reads the `tokens.json` manifest and the `tokens/*.tokens.json` collections. The CSS variable prefix is `--gd-`.

The React `Button` in `@goodlam/react` is styled only by these generated `--gd-button-*` variables.

```bash
pnpm --filter @goodlam/tokens generate
pnpm --filter @goodlam/tokens check
```

Generated files live in `generated/` and are committed. `check` catches drift from the schema.

Brand helper (`resolveBrand`, `applyBrand`): computes black or white text on a fill by WCAG 2, and in the dark theme softens a too-contrasty color (proposal: a 10:1 ceiling).

Standard: [docs/05-codegen.md](../../docs/05-codegen.md).
