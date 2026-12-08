---
"@goodlam/spec": minor
"@goodlam/tokens": minor
"@goodlam/react": minor
"@goodlam/mcp": minor
---

Add Textarea (t68u): the TextField, taller, with an adjustable height and a character counter. Status placeholder until review.

- `@goodlam/tokens`: `text-area.*` component tokens (`--gd-text-area-*`). Everything shared with the TextField aliases `text-field.*`, so themes and high contrast carry over. New: `height.min` / `height.max`, `size.N.padding-block`, `handle.*`, `counter.*`, `transition.*`. Adds the `motion.*` base tokens (same names and values as the primitives branch), `cubicBezier` token values and a prefers-reduced-motion block in the generator.
- `@goodlam/react`: `TextArea` on React Aria Components, exported from `@goodlam/react` and `@goodlam/react/textarea` (`label`, `isLabelHidden`, `description`, `errorMessage`, `maxLength`, `isLimitEnforced`, `minHeight`, `maxHeight`, `defaultHeight`, `onHeightChange`, `isResizable`, `isPending`, `isSkeleton`, `size`).
- `@goodlam/spec`: `text-area` entry in `components.json`, `rules/text-area.rules.md` with its JSON mirror, an `areas` array in the rules schema, a size-scale check against the TextField tokens.
- `@goodlam/mcp`: Textarea rules in the catalog; `check_violations` accepts `textArea`.
