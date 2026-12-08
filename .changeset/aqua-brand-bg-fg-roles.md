---
"@goodlam/spec": minor
"@goodlam/tokens": minor
"@goodlam/react": minor
"@goodlam/mcp": minor
---

Brand is now Aqua and role tokens are regrouped (t54u, t56u). Breaking token renames:

- `background.color.*` → `bg.color.*` (`--gd-background-color-*` → `--gd-bg-color-*`)
- `text.color.*` → `fg.color.*` (`--gd-text-color-*` → `--gd-fg-color-*`)
- `text.font.*` → `typography.font.*` and `text.style.*` → `typography.style.*` (moved from role to the typography layer)

Added: base `color.aqua.*` (Figma palette, 500 = `#00a3b2`), base `color.neutral-alpha.{15,32,40}`, role `fg.color.brand`, `fixed.color.dark`, `fixed.color.light`. Changed: `brand.color.default` → `{color.aqua.500}`; base `color.green.*` replaced with the current Figma palette (500 = `#00cc3d`); the secondary Button fill is translucent (neutral 500 at 15% light, 32% dark, 40% dark high contrast).
