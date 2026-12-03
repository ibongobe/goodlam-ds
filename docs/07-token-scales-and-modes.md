# Scales, modes, and intake notes

This document records how Stage 2 tokens were assembled: progressive-growth formulas, what was taken from Figma as-is, what was filled in, what was generated as a draft, where Neutral diverges from the board, and which colors look questionable. The primary values are the JSON in `@goodlam/spec`. Intake details are in [figma-intake-notes.md](figma-intake-notes.md). Decisions are Evgeny’s answers in t16u.

Builder: `packages/spec/scripts/build-intake-tokens.mjs`. Rebuild: `node packages/spec/scripts/build-intake-tokens.mjs`, then `pnpm --filter @goodlam/tokens generate`.

## What was accepted from t16u

1. Neutral comes from Figma variables, not from the overlay on the board. Discrepancies are below.
2. Every step of every color series was filled in, including Yellow `#f4c900`. Questionable colors are marked.
3. In base, Green stays `#00fb64`. The brand lives in role: `brand.color.default` → `{color.green.500}`, `userEditable`.
4. High contrast was generated automatically and is marked `draft`. The showcase has base and high contrast modes together with light/dark. The mode axis is extensible.
5. Inter variable is loaded from Google Fonts.
6. Five weights on all 12 typography roles.
7. Desktop/tablet/mobile adaptivity from `.typography` is mandatory.
8. Radius 38 is kept.
9. Shadow alpha was raised by one step on the opacity scale; the shape was not touched. In high contrast, one more step.
10. Scale regularities are recorded in `rules.json`. Missing steps are filled in only when the rule needs it; fills are marked. Figma values were not changed except for the agreed edits.

## Scales

The formulas repeat `rules.json`. They describe the already existing series and how to add the next step, without replacing the Figma table.

### Size

A piecewise-constant step, matching the board and the variables. Nothing had to be filled in:

- `0`
- `2–24` step 2
- `28–32` step 4
- `40–80` step 8
- `96–160` step 16
- `192–256` step 32

`size.0` = `0px`: the board has a label, but there was no variable. The next step after 256 under the same formula is 288, if needed.

### Radius

Values match the `size` token of the same number, except for the exceptions. On the board: 2, 4, 6, 8, 10, 12, 16, 20, 24, 32, **38**, 48, 56, 64, and 9999 (`radius.full`).

Filled in and marked `filled`: **`radius.28`** (so the step of 4 continues from 24 to 32, matching size). This radius was not in Figma.

`radius.38` is an exception, not a member of the size scale (there is no step 38 in size), so it is a literal `38px`, not an alias.

Smooth corners: `--gd-radius-corner-shape` defaults to `round`; under `@supports (corner-shape: squircle)` it becomes `squircle`. In Figma, `cornerSmoothing` was 0. This is a progressive enhancement, below the Goodlam browser floor.

### Opacity

A fixed series of black percentages, neither a linear nor a geometric progression: 1, 3, 5, 8, 13, 18, 25, 40, 50, 66, 77, 85, 95. Tokens are `#000000` plus `alpha`. There is no 100% step on the scale. Values were not fitted with a formula.

### Shadows

Three layers (near, hairline 0/0/blur 1, ambient), spread 0, x 0. Through index-4, near y and blur double. Far blur is almost always `2 × y`, except index-1 (6 instead of 4) and index-8 (**250** instead of 256). Index-8 has y=48, blur=96, opacity/8 instead of a near layer.

Alpha in base: the original Figma value plus one opacity step (`3→5`, `5→8`, `8→13`, `13→18`). In high contrast, plus two steps. Geometry was not changed. Original Figma alphas stay in the intake notes and are not emitted into CSS.

### Typography and line height

The Figma table is authoritative. The lh/size ratio falls slightly as the font size grows. Known pairs (px): 8→12, 10→16, 12→18, 14→20, 16→22, 18→24, 20→28, 24→32, 28→32, 32→40, 40→48, 48→56, 64→72, 80→96.

For a size outside the table: linearly interpolate the ratio between neighbouring known sizes, then round lh to 4px when size ≥ 20 and to 2px when size < 20. Do not replace tabulated values with this formula.

Adaptivity of the 12 roles comes from `.typography` (desktop / tablet / mobile). The 768 and 1024 px thresholds were not defined in Figma and are marked `draft` in `tokens.json` → `axes.viewport`.

Tracking is a percent of the font size, as in the Text styles. Pairings and gaps come from board 19:87: a display or heading is followed by `body-primary` medium; gaps are adaptive for display/heading and one-size for body.

## Neutral: variables versus the board

Variables are used (t16u #1). Below are the steps where the overlay on the board differs. The JSON uses the “variable” column.

| Step | Variable (in JSON) | Overlay on the board |
| --- | --- | --- |
| 25 | `#f7f8f9` | `#f7f7f8` |
| 50 | `#f0f1f2` | `#f0f0f1` |
| 75 | `#e7e7e9` | `#e8e8e9` |
| 400 | `#87878b` | `#85858b` |
| 900 | `#131314` | `#141416` |
| 925 | `#0c0c0d` | `#0f0f11` |
| 975 | `#050505` | `#050506` |

Steps without a variable, taken from the board (overlay) and marked `filled`: **100, 150, 200, 700, 750, 850, 950**.

## Filled-in color series

The 500 bases from Figma (variables, except Yellow): green `#00fb64`, yellow `#f4c900` (a literal from the board; there was no variable), orange `#ff7f17`, red `#da3737`, violet `#8700f5`, blue `#473dff`.

The remaining steps are an sRGB overlay of white or black in the same fractions as on the board (25=95% white, 50=90%, …, 400=20% white, 600=20% black, …, 975=95% black). They are marked `source: figma-overlay` and `filled`.

### Questionable (mud / hue shift)

Check: OKLCH relative to the 500 base (hue shift ≥ 12°, chroma loss in the mid range, dark yellow/green shifting toward olive). This is not a correction, only a `questionable` mark in `$extensions.com.goodlam`.

- `color.green.950` `#00190a`, `color.green.975` `#000d05` — dark green shifts toward olive
- `color.yellow.850` `#493c00`, `900` `#312800`, `925` `#251e00`, `950` `#181400`, `975` `#0c0a00` — dark yellow loses purity and shifts toward olive / brown
- `color.orange.950` `#190d02`, `color.orange.975` `#0d0601` — hue shift
- `color.violet.975` `#07000c` — hue shift
- `color.blue.50` `#edecff`, `75` `#e3e2ff`, `100` `#dad8ff`, `150` `#c8c5ff`, `200` `#b5b1ff` — hue shift in the light steps (a typical effect of a white overlay in sRGB)
- `color.blue.975` `#04030d` — hue shift

## High contrast (draft)

Generated, not from Figma. Goal: primary and inverse text ≥ 7:1, secondary and muted ≥ 4.5:1, the least-extreme step that still meets the threshold. The brand is not recolored and is not softened in the dark theme. Shadows are one step harder than in base.

| Theme | Canvas | primary | secondary / muted | inverse text |
| --- | --- | --- | --- | --- |
| light | `#ffffff` | neutral 600 (7.76:1) | neutral 500 (5.69:1) | 300 on black |
| dark | `#000000` | neutral 300 (8.36:1) | neutral 400 (5.87:1) | 600 on white |

Background index-2 / index-4 differ slightly from the canvas so layers stay distinct. Theme-file status is `draft`.

## What is not a final invention

- **Breakpoints 768 / 1024** — draft. Font-size and line-height values still come from Figma.
- **`brand.color.hover`** was not in the intake; the token was not added.
- **Control paddings and radius** (`control.padding-inline` 12, `padding-block` 6, `control.border.radius` 6, `disabled-opacity` 0.5) were carried over from the previous placeholder and bound to the existing size scale; this is not a decision from a button mock.
- **Shadow hairlines** on the higher indexes were also raised by one step (as in t16u #9). The intake had a separate cautious suggestion not to raise hairline above opacity/13 — it was not applied and can be revisited.
- The `@goodlam/react` button is not wired to the variables yet.

## Showcase

Fumadocs in `apps/docs`: Overview, Color, Size, Radius, Opacity, Shadow, Typography, Display modes. Theme, mode, and viewport switchers apply to the whole document. Data is read from the JSON and the generated files.
