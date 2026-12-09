---
"@goodlam/spec": minor
"@goodlam/tokens": minor
"@goodlam/react": minor
"@goodlam/mcp": minor
---

Add Tooltip (t75u), plain and rich, status placeholder until review.

- `@goodlam/tokens`: new `tooltip.*` component tokens (`--gd-tooltip-*`): plain on the inverse surface, rich on the Popover surface (dark and high contrast follow the role and popover tokens), motion on `motion.fast` and the emphasized easing.
- `@goodlam/react`: hand-written `Tooltip` (no react-aria-components, 9.6 kB gzip with tailwind-variants) with `TooltipMedia`, `TooltipTitle`, `TooltipBody`, `TooltipActions` and `computeTooltipPosition`; exported from `@goodlam/react` and `@goodlam/react/tooltip`. Hover delay, keyboard focus, Escape, hover bridge, one open at a time with warm-up, tap toggle for rich on touch, 12 placements with flip, shift and an arrow, top layer through the Popover API.
- `@goodlam/spec`: `tooltip` entry in `components.json` (with an optional `props` object and `a11y.touch` in the schema), `rules/tooltip.rules.md` with its JSON mirror (proposals); popover rules now point to Tooltip.
- `@goodlam/mcp`: Tooltip in the catalog; `check_violations` with `component` flags undesigned variant / placement values, style overrides and more than 2 rich actions.
