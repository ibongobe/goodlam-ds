# Icon rules for agents

> **What this file is.** How the Goodlam DS uses icons, in Figma and in code. Give it to your coding agent.
> The icon set is recorded in `packages/spec/examples/components.json` → `icons`. Icon sizes live in the component tokens (`*.icon.size`, 16 / 18 / 20 / 24).

Status: accepted rules come from Evgeny (t46u: Tabler is the icon set; t76u review: "based on Tabler, 24 px size / 1.5 px stroke", the Figma page `icon`, node 163-6241, is the source; symbols are never recolored). Everything marked **proposal** is derived and waits for review.

## Source

| Where | What | Status |
| --- | --- | --- |
| Figma | Page `icon` (163-6241): components `icon/<tabler-name>` (outline and filled grids by category) and `symbol/brand-*`. 24 × 24 masters, vectors outlined, Scale constraints. Use instances of these components; do not draw or paste SVGs. | accepted |
| Code | `@tabler/icons-react` (MIT, Paweł Kuna), a peer dependency of `@goodlam/react`. Import one icon at a time from its subpath: `import IconX from "@tabler/icons-react/icons/IconX"`, and pass `stroke={1.5}`. | accepted |
| DS glyphs | Chevron down (Select), chevron right (ListItem), check (Select option), search (ListPopover), x (TextField clear) are Tabler, drawn through `packages/react/src/icons.tsx`. | accepted |
| Not Tabler | The Checkbox check / minus marks (animated stroke, drawn for the control) and the Textarea resize grip stay custom. The spinners (Button, TextField, Textarea, Popover) stay the current CSS ring, not Tabler `loader-2`. | accepted (Evgeny, t74u) |

## Rules

### `icons-tabler-only` — STRICT · accepted

Every UI icon is a Tabler icon: in Figma an instance from the `icon` page, in code a `@tabler/icons-react` component. No other icon packs, emoji or hand-drawn SVGs.

Why: Evgeny (t46u, t76u).

### `icons-stroke-1-5` — STRICT · accepted

Icons use the 1.5 px stroke at the 24 px master: `stroke={1.5}` in code (the Tabler default is 2). Filled icons (`icon/*-filled`) have no stroke.

Why: Evgeny (t76u): "based on Tabler, 24px size / 1.5px stroke".

### `icons-stroke-scales` — RECOMMENDATION · accepted

The stroke scales with the icon: 1.5 at 24, 1.125 at 18, 1 at 16 (code: `stroke={1.5}` is in viewBox units, so a CSS-sized icon scales it; Figma: the outlined masters use Scale constraints). Do not keep a fixed 1.5 px at small sizes.

Why: derived from the Figma masters (outlined vectors with Scale constraints). Evgeny (t74u): keep it.

### `icons-size-tokens` — STRICT · accepted

Icon size comes from the component token (`button.size.N.icon.size`, `text-field.size.N.icon.size`, `tabs.size.N.icon.size`, …): 16 / 18 / 20 (24 for the largest sizes). Do not pass `size` to the icon or set a width by hand inside a DS component; the component sizes its icon slot.

Why: Evgeny (t76u): keep the icon-size tokens.

### `icons-color-current` — STRICT · accepted

Icons take the text color of their slot (`currentColor` in code; in Figma the vector fill bound to the component's icon color variable). Never recolor `symbol/*` (brand logos, coins): use them as they are.

Why: Evgeny (t76u, note on the icon page): "Нельзя менять цвет в символах! Используй как есть" (do not recolor symbols, use them as is).

### `icons-decorative-hidden` — STRICT · proposal

Icons next to a text label are decorative: `aria-hidden`. An icon-only control gets an `aria-label` on the control, not on the icon.

Why: derived (WCAG 1.1.1, 4.1.2).

### `icons-one-by-one` — RECOMMENDATION · accepted

Import icons one by one (per-icon subpath) so a bundle ships only the glyphs it draws; never `import * as Icons`.

Why: Evgeny (t76u): import icons one by one. The barrel import costs bundle size when tree shaking is off.

## Anti-patterns

- A Lucide / Heroicons / Material icon next to Tabler icons.
- `<IconX />` without `stroke={1.5}` (2 px default stroke).
- A recolored brand symbol (a blue Telegram logo turned gray).
- A pasted SVG path in a component instead of an instance / import.
